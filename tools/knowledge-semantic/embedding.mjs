import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { env, pipeline } from '@huggingface/transformers';

// Pinned embedding models. The weights live only in the ignored cache; these
// manifests are the versioned record of what the measurement used.
export const models = {
  // Multilingual E5 (MIT): candidate for all three locales.
  e5: {
    id: 'intfloat/multilingual-e5-small',
    revision: '614241f622f53c4eeff9890bdc4f31cfecc418b3',
    licence: 'MIT',
    dimension: 384,
    locales: ['de', 'en-US', 'en-GB'],
    prefixes: { passage: 'passage: ', query: 'query: ' },
    files: [
      {
        path: 'config.json',
        bytes: 655,
        sha256: '69137736cab8b8903a07fe8afaafdda25aac55415a12a55d1bffa9f581abf959',
      },
      {
        path: 'tokenizer.json',
        bytes: 17082730,
        sha256: '0b44a9d7b51c3c62626640cda0e2c2f70fdacdc25bbbd68038369d14ebdf4c39',
      },
      {
        path: 'tokenizer_config.json',
        bytes: 443,
        sha256: 'a1d6bc8734a6f635dc158508bef000f8e2e5a759c7d92f984b2c86e5ff53425b',
      },
      {
        path: 'special_tokens_map.json',
        bytes: 167,
        sha256: 'd05497f1da52c5e09554c0cd874037a083e1dc1b9cfd48034d1c717f1afc07a7',
      },
      {
        path: 'onnx/model.onnx',
        bytes: 470268510,
        sha256: 'ca456c06b3a9505ddfd9131408916dd79290368331e7d76bb621f1cba6bc8665',
      },
    ],
  },
  // English gte-small (MIT) as served by the Supabase Edge Runtime (onnx/model.onnx, mean pool,
  // normalise). English-only comparison, therefore never eligible for the three-locale holdout.
  gte: {
    id: 'Supabase/gte-small',
    revision: '93b36ff09519291b77d6000d2e86bd8565378086',
    licence: 'MIT',
    dimension: 384,
    locales: ['en-US', 'en-GB'],
    prefixes: { passage: '', query: '' },
    files: [
      {
        path: 'config.json',
        bytes: 583,
        sha256: '00273cdfb3e05c7304d180270bdef8adae45023e7bdfc396338bdd815943dc59',
      },
      {
        path: 'tokenizer.json',
        bytes: 711661,
        sha256: 'da0e79933b9ed51798a3ae27893d3c5fa4a201126cef75586296df9b4d2c62a0',
      },
      {
        path: 'tokenizer_config.json',
        bytes: 557,
        sha256: '73687f47b47aedc8bfa8712f7e6616450058f1f1bb3d5e5861f8a92964d6467a',
      },
      {
        path: 'special_tokens_map.json',
        bytes: 125,
        sha256: 'b6d346be366a7d1d48332dbc9fdf3bf8960b5d879522b7799ddba59e76237ee3',
      },
      {
        path: 'onnx/model.onnx',
        bytes: 133093490,
        sha256: '398a29991324e0b383afa13375d681ced3079c83e097fb1ebd9290d7498523b3',
      },
    ],
  },
};
export const runtime = '@huggingface/transformers 4.3.2 (onnxruntime-node 1.30.0, fp32, CPU)';
export const pooling = 'attention-mask mean, L2-normalised';

export const cacheRoot = new URL(
  '../../artifacts/quality/knowledge-semantic-cache/models/',
  import.meta.url,
);

// Verifies size and SHA-256 of every model file before any use.
export async function verifyModelFiles(model) {
  for (const file of model.files) {
    const url = new URL(`${model.id}/${file.path}`, cacheRoot);
    assert.equal((await stat(url)).size, file.bytes, `Unexpected size for ${file.path}`);
    const sha = createHash('sha256')
      .update(await readFile(url))
      .digest('hex');
    assert.equal(sha, file.sha256, `Checksum mismatch for ${file.path}`);
  }
}

export async function loadEmbedder(model, sessionOptions, { verify = true } = {}) {
  if (verify) await verifyModelFiles(model);
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = cacheRoot.pathname;
  const extractor = await pipeline('feature-extraction', model.id, {
    dtype: 'fp32',
    device: 'cpu',
    ...(sessionOptions ? { session_options: sessionOptions } : {}),
  });
  const embed = async (texts) => {
    const output = await extractor(texts, { pooling: 'mean', normalize: true });
    assert.deepEqual(output.dims, [texts.length, model.dimension]);
    const data = output.data;
    return texts.map((_, i) =>
      Array.from(data.subarray(i * model.dimension, (i + 1) * model.dimension)),
    );
  };
  return {
    extractor,
    passages: (texts) => embed(texts.map((text) => model.prefixes.passage + text)),
    query: async (text) => (await embed([model.prefixes.query + text]))[0],
    dispose: () => extractor.dispose(),
  };
}

export const vectorLiteral = (vector) => `[${vector.map((v) => v.toFixed(7)).join(',')}]`;
