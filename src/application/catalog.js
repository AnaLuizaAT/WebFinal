import { connectAuthors, filterPosts, summarizePosts } from '../domain/posts.js';

// O caso de uso recebe o repositório: não depende de fetch nem do DOM.
export function createCatalog(repository) {
  let posts = [];
  return {
    async load() {
      const data = await repository.load();
      posts = connectAuthors(data.posts, data.users);
      return data.users;
    },
    query(criteria) {
      const results = filterPosts(posts, criteria);
      return { posts: results, summary: summarizePosts(results) };
    },
  };
}
