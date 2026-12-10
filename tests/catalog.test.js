import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../src/application/catalog.js';
import { createPostRepository } from '../src/infrastructure/json-placeholder.js';

const posts = [
  { id: 2, userId: 1, title: 'Conexão web', body: 'Dois mundos' },
  { id: 1, userId: 2, title: 'Aprender JavaScript', body: 'Uma nova conexão' },
];
test('integra autores, combina filtros e resume todos os resultados sem alterar a origem', async () => {
  const catalog = createCatalog({ load: async () => ({ posts, users: [{ id: 1, name: 'Ana' }, { id: 2, name: 'Beto' }] }) });
  await catalog.load();
  const result = catalog.query({ search: ' CONEXAO ', author: '1' });
  assert.equal(result.posts[0].author, 'Ana');
  assert.deepEqual(result.summary, { posts: 1, authors: 1, words: 4 });
  assert.deepEqual(catalog.query().posts.map((post) => post.id), [1, 2]);
  assert.deepEqual(posts.map((post) => post.id), [2, 1]);
  assert.deepEqual(catalog.query({ search: 'inexistente' }).summary, { posts: 0, authors: 0, words: 0 });
  assert.equal(catalog.query({ sort: 'title' }).posts[0].id, 1);
});
test('repositório rejeita erros HTTP e formatos inválidos', async () => {
  await assert.rejects(createPostRepository(async () => ({ ok: false, status: 503 })).load(), /HTTP 503/);
  await assert.rejects(createPostRepository(async () => ({ ok: true, json: async () => ({}) })).load(), /Resposta inválida/);
  await assert.rejects(createPostRepository(async () => ({ ok: true, json: async () => [{}] })).load(), /Dados incompatíveis/);
});
