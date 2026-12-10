import { createCatalog } from './application/catalog.js';
import { createPostRepository } from './infrastructure/json-placeholder.js';
import { createView } from './presentation/view.js';

const catalog = createCatalog(createPostRepository());
const view = createView();
const form = document.getElementById('filters');
const pageSize = 9;
let page = 1;
let criteria = {};

function render() { view.render(catalog.query(criteria), page, pageSize); }

async function load() {
  view.setLoading(true);
  view.setStatus('Carregando publicações…');
  try {
    const users = await catalog.load();
    view.renderAuthors(users, criteria.author);
    page = 1;
    render();
  } catch {
    view.setStatus('Não foi possível carregar os dados. Confira sua conexão e clique em Atualizar dados para tentar novamente.');
  } finally {
    view.setLoading(false);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  criteria = Object.fromEntries(new FormData(form));
  page = 1;
  render();
});
form.addEventListener('reset', () => { criteria = {}; page = 1; render(); });
document.getElementById('reload').addEventListener('click', load);
document.getElementById('previous').addEventListener('click', () => { if (page > 1) { page--; render(); } });
document.getElementById('next').addEventListener('click', () => {
  if (page < Math.ceil(catalog.query(criteria).posts.length / pageSize)) { page++; render(); }
});
load();
