const number = new Intl.NumberFormat('pt-BR');

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  // Dados da API entram como texto, nunca como HTML executável.
  node.textContent = text;
  return node;
}

function createPostCard(post) {
  const card = element('article', 'post-card', '');
  const top = element('div', 'card-top', '');
  top.append(element('span', 'post-tag', 'PUBLICAÇÃO'), element('span', 'post-id', `Nº ${String(post.id).padStart(3, '0')}`));
  const author = element('div', 'card-author', '');
  const initials = post.author.split(' ').slice(0, 2).map((part) => part[0]).join('');
  author.append(element('span', 'avatar', initials), element('span', '', post.author));
  const details = element('details', 'post-details', '');
  details.append(element('summary', '', 'Ler publicação completa'), element('p', 'full-body', post.body));
  card.append(top, element('h3', '', post.title), element('p', 'excerpt', post.body), details, author);
  return card;
}

export function createView() {
  const find = (id) => document.getElementById(id);
  return {
    setLoading(loading) {
      find('posts').setAttribute('aria-busy', String(loading));
      find('reload').disabled = loading;
      for (const control of find('filters').elements) control.disabled = loading;
    },
    setStatus(message) { find('status').textContent = message; },
    renderAuthors(users, selected = '') {
      find('author').replaceChildren(new Option('Todos os autores', ''), ...users.map((user) => new Option(user.name, user.id)));
      find('author').value = selected;
    },
    render({ posts, summary }, page, pageSize) {
      find('post-count').textContent = number.format(summary.posts);
      find('author-count').textContent = number.format(summary.authors);
      find('word-count').textContent = number.format(summary.words);
      const start = (page - 1) * pageSize;
      find('posts').replaceChildren(...posts.slice(start, start + pageSize).map(createPostCard));
      find('empty').hidden = posts.length > 0;
      const pages = Math.max(1, Math.ceil(posts.length / pageSize));
      find('pagination').hidden = posts.length === 0;
      find('previous').disabled = page === 1;
      find('next').disabled = page === pages;
      find('page-label').textContent = `Página ${page} de ${pages}`;
      this.setStatus(posts.length ? `Exibindo ${start + 1}–${Math.min(start + pageSize, posts.length)} de ${posts.length} publicações` : '0 publicações encontradas');
    },
  };
}
