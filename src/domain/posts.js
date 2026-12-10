const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// map transforma os dados externos no modelo que a aplicação utiliza.
export function connectAuthors(posts, users) {
  const authors = new Map(users.map((user) => [user.id, user]));
  return posts.map((post) => ({ ...post, author: authors.get(post.userId)?.name ?? 'Autor desconhecido' }));
}

export function filterPosts(posts, { search = '', author = '', sort = 'id' } = {}) {
  const term = normalize(search.trim());
  // filter combina os critérios sem modificar a coleção original.
  return posts.filter((post) => (
    (!author || post.userId === Number(author)) &&
    normalize(`${post.title} ${post.body}`).includes(term)
  )).sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title, 'pt-BR') : a.id - b.id);
}

export function summarizePosts(posts) {
  // reduce acumula estatísticas da coleção filtrada, não apenas da página atual.
  const summary = posts.reduce((result, post) => {
    result.authors.add(post.userId);
    result.words += `${post.title} ${post.body}`.trim().split(/\s+/).filter(Boolean).length;
    return result;
  }, { authors: new Set(), words: 0 });
  return { posts: posts.length, authors: summary.authors.size, words: summary.words };
}
