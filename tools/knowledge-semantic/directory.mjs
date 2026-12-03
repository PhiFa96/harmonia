import { createHash } from 'node:crypto';
import { countTokens } from '@anthropic-ai/tokenizer';

const directoryTool = {
  name: 'select_articles_fixture',
  input_schema: {
    type: 'object',
    properties: { ids: { type: 'array', items: { type: 'string' }, maxItems: 3 } },
    required: ['ids'],
  },
};

// Select from the simulated prompt and exercise both tool-use and empty paths.
function simulatedAdapter(request) {
  const entries = JSON.parse(request.system[0].text);
  const hash = createHash('sha256').update(request.messages[0].content).digest();
  const ids = hash[0] % 4 === 0 ? [] : [entries[hash[1] % entries.length].id];
  return { type: 'tool_use', name: request.tools[0].name, input: { ids } };
}

// A study-only tool contract. The fixture never contacts a model and never sees expected articles.
export function simulatedDirectory(snapshot, topics, bundle) {
  const directories = new Map();
  for (const locale of ['de', 'en-US', 'en-GB']) {
    const entries = topics
      .filter((entry) => entry.locale === locale)
      .map(({ articleId, title, terms }) => ({ id: articleId, title, topics: terms }));
    const prompt = {
      type: 'text',
      text: JSON.stringify(entries),
      cache_control: { type: 'ephemeral' },
    };
    directories.set(locale, { entries, prompt });
  }
  const chunks = new Map();
  for (const chunk of snapshot.chunks) {
    const key = `${chunk.locale}:${chunk.articleId}`;
    const list = chunks.get(key) ?? [];
    list.push({ id: chunk.id });
    chunks.set(key, list);
  }
  function tool(locale, ids) {
    const selected = ids.slice(0, 3).map((id) => chunks.get(`${locale}:${id}`)?.[0]);
    return bundle(snapshot, locale, selected.filter(Boolean));
  }
  return {
    counts: Object.fromEntries(
      [...directories].map(([locale, { entries, prompt }]) => [
        locale,
        {
          articles: entries.length,
          bytes: Buffer.byteLength(prompt.text),
          legacyClaudeTokens: countTokens(prompt.text),
        },
      ]),
    ),
    // Select fixed, deterministic indices from a hash of the question to exercise the protocol.
    async run({ locale, question }) {
      const { prompt } = directories.get(locale);
      const response = simulatedAdapter({
        system: [prompt],
        tools: [directoryTool],
        messages: [{ role: 'user', content: question }],
      });
      return tool(locale, response.input.ids);
    },
    tool,
  };
}
