import { readFile } from 'node:fs/promises';

// The existing RPC is installed verbatim in the disposable transaction.
export const migrations = [
  '20261014020000_knowledge.sql',
  '20261020020000_knowledge_search_v2.sql',
  '20261022190000_knowledge_stage_five.sql',
  '20261022200000_knowledge_query_coverage.sql',
].map((name) => new URL(`../../supabase/migrations/${name}`, import.meta.url));

export async function installIndex(client, snapshot) {
  await client.query('create table public.tutor_requests(prompt_version integer)');
  for (const role of ['anon', 'authenticated', 'service_role']) {
    await client.query(
      `do $$ begin create role ${role}; exception when duplicate_object then null; end $$`,
    );
  }
  for (const migration of migrations) await client.query(await readFile(migration, 'utf8'));
  await client.query('select public.replace_knowledge_index($1,$2,$3,$4,$5)', [
    snapshot.lane,
    snapshot.digest,
    snapshot.contentVersion,
    snapshot.articleCount,
    JSON.stringify(snapshot.chunks),
  ]);
}

export async function installTopics(client, topics) {
  await client.query(`create temporary table w1_topics (locale text, article text, topics text,
    terms tsvector, primary key (locale, article)) on commit drop`);
  await client.query(
    `insert into w1_topics select locale, article, topics, setweight(to_tsvector(
      case when locale='de' then 'pg_catalog.german'::regconfig else 'pg_catalog.english'::regconfig end,
      topics), 'A')
     from jsonb_to_recordset($1::jsonb) as records(locale text, article text, topics text)`,
    [
      JSON.stringify(
        topics.map(({ locale, articleId, terms }) => ({
          locale,
          article: articleId,
          topics: terms.join(' '),
        })),
      ),
    ],
  );
}

export async function baselineHits(client, snapshot, query) {
  const { rows } = await client.query(
    'select public.search_knowledge($1,$2,$3,$4,$5) as response',
    [snapshot.lane, snapshot.digest, query.locale, query.question, []],
  );
  if (rows[0].response.state !== 'ready') throw new Error('Baseline index not ready');
  return rows[0].response.hits;
}

// V1 uses the existing lexical ranking formula with an A-weighted topic vector.
// Similarity is bounded to [0,1] and exported separately for V3 admission.
const withTopics = `
with config as (
  select case when $3='de' then 'pg_catalog.german'::regconfig
    else 'pg_catalog.english'::regconfig end as language
), input as (
  select websearch_to_tsquery(language,$4) as exact,
    array(select to_tsquery(language,quote_literal(lexeme)||':*')
      from unnest(tsvector_to_array(to_tsvector(language,$4))) lexeme limit 32) as terms,
    (select to_tsquery(language,string_agg(quote_literal(lexeme)||':*',' | '))
      from (select unnest(tsvector_to_array(to_tsvector(language,$4))) as lexeme limit 32) lexemes) as broad
  from config
), features as (
  select c.id, (c.tsv || a.terms) as tsv, i.*,
    greatest(extensions.word_similarity(c.title,left($4,512)),
      extensions.word_similarity(c.heading,left($4,512)),
      extensions.word_similarity(a.topics,left($4,512))) as lexical_similarity
  from public.knowledge_chunks c join w1_topics a on a.locale=c.locale and a.article=c.article_id
  cross join input i
  where c.lane=$1 and c.snapshot=$2 and c.locale=$3
), ranked as (
  select id, greatest(coverage,lexical_similarity)::float8 as similarity,
    ((case when tsv@@exact then 2+ts_rank_cd(tsv,exact,32)
      when tsv@@broad then ts_rank_cd(tsv,broad,32) else 0 end)
      +4*coverage+4*lexical_similarity)::float8 as rank,
    ((numnode(exact)>0 and tsv@@exact) or (broad is not null and tsv@@broad)
      or lexical_similarity>0.25) as eligible
  from features cross join lateral (select coalesce(
    (select count(*) from unnest(terms) term where tsv@@term)::float8/nullif(cardinality(terms),0),0) as coverage) q
), position as (
  select *, row_number() over (partition by eligible order by rank desc,id) as pos from ranked
)
select id,similarity,coalesce(eligible,false) and pos<=24 as selected
from position where (eligible and pos<=24) or id=any($5::text[])
order by rank desc,id`;

export async function topicHits(client, snapshot, query, baseline = []) {
  const { rows } = await client.query(withTopics, [
    snapshot.lane,
    snapshot.digest,
    query.locale,
    query.question,
    baseline.map(({ id }) => id),
  ]);
  return rows;
}
