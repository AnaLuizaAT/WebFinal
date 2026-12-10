export function createPostRepository(fetchData = globalThis.fetch) {
  async function get(resource) {
    const response = await fetchData(`https://jsonplaceholder.typicode.com/${resource}`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Falha na API: HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Resposta inválida da API');
    return data;
  }

  return {
    async load() {
      const [posts, users] = await Promise.all([get('posts'), get('users')]);
      if (!posts.every((post) => Number.isInteger(post.id) && Number.isInteger(post.userId) && typeof post.title === 'string' && typeof post.body === 'string') ||
        !users.every((user) => Number.isInteger(user.id) && typeof user.name === 'string')) {
        throw new Error('Dados incompatíveis com o formato esperado');
      }
      return { posts, users };
    },
  };
}
