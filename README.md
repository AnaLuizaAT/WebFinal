# Nexo — Explorador de publicações

Trabalho de Web Dinâmica com HTML, CSS e JavaScript puro (ES modules). Consulta publicações e autores reais da API de demonstração JSONPlaceholder, apresenta cartões paginados e permite buscar por título/conteúdo, filtrar por autor e ordenar por título ou número. A interface é em português; o conteúdo da API é mantido no idioma original.

## Executar

Requisito: Node.js 20 ou superior. Não há dependências para instalar.

```sh
npm start
```

Abra o endereço exibido no terminal. A consulta ao JSONPlaceholder precisa de internet.

```sh
npm test
```

## Onde estão filter, map e reduce?

- `src/domain/posts.js`: `filterPosts` usa **filter** para combinar texto e autor. A busca ignora maiúsculas, espaços nas pontas e acentos.
- `connectAuthors` usa **map** para criar publicações com o nome do autor, sem modificar as respostas originais. A apresentação também usa map para criar os cartões.
- `summarizePosts` usa **reduce** para acumular palavras e autores únicos. O resumo corresponde a todos os resultados filtrados, antes da paginação. Palavras são contadas pelo espaço em branco, incluindo título e corpo.

## Organização e princípios

```text
src/domain/posts.js                    regras puras de transformação e consulta
src/application/catalog.js             caso de uso, com repositório injetado
src/infrastructure/json-placeholder.js acesso HTTP e validação das respostas
src/presentation/view.js               criação e atualização do DOM
src/main.js                            composição, estado da tela e eventos
```

As dependências das regras apontam para dentro: domínio sem DOM ou rede; aplicação conhece apenas o contrato `repository.load() -> { posts, users }`. O ponto de entrada conecta as camadas.

- **Clean Code:** nomes descritivos, funções curtas, responsabilidades explícitas, `const`, comparação estrita e comentários sobre decisões.
- **Clean Architecture e SOLID:** separação de responsabilidades e inversão de dependência por injeção do repositório. Um repositório alternativo pode obedecer ao mesmo contrato sem mudar o caso de uso. Não há hierarquias de classes ou interfaces artificiais para forçar princípios que não se aplicam ao tamanho do projeto.
- **DRY:** centralização das consultas HTTP, normalização da busca, composição dos cartões e regras de resumo.
- **KISS e YAGNI:** sem framework, biblioteca, banco, autenticação ou operações CRUD que não foram solicitadas.

Há estados de carregamento, falha com nova tentativa, lista vazia e navegação de páginas. Dados externos são inseridos com `textContent`, evitando interpretação como HTML. Campos têm rótulos, botões usam HTML nativo e os resultados são anunciados com `role="status"`. O formulário usa `submit` e `preventDefault`, permite Enter e limita a busca a 120 caracteres. Uma busca vazia é válida e mostra a coleção.

## Fluxo de teste manual

Com o servidor em execução, siga as etapas em ordem. Os números abaixo correspondem à coleção de demonstração do JSONPlaceholder.

| Etapa | O que fazer | Resultado esperado |
| --- | --- | --- |
| 1. Carregar a coleção | Abra a aplicação e aguarde o carregamento. | Os indicadores mostram 100 publicações e 10 autores. A primeira página exibe os cartões de nº 001 a 009 com título, trecho e nome do autor. |
| 2. Ler uma publicação | No cartão nº 002, clique em **Ler publicação completa**. Clique novamente. | O primeiro clique expande o texto completo no cartão e o segundo o recolhe. |
| 3. Filtrar por autor | Selecione **Leanne Graham** e clique em **Buscar**. | O resumo passa a mostrar 10 publicações e 1 autor. Todos os cartões exibidos são de Leanne. |
| 4. Trocar de página | Clique em **Próxima** e depois em **Anterior**. | A segunda página contém apenas a publicação nº 010. Ao voltar, reaparecem as nove primeiras. Os totais de publicações, autores e palavras permanecem iguais porque abrangem as duas páginas. |
| 5. Combinar texto e autor | Mantenha Leanne selecionada, digite `reprehenderit` na busca e pressione **Enter**. | Os resultados são de Leanne e contêm o termo no título ou no conteúdo. O nº 001 aparece pelo título e o nº 003 pelo conteúdo. |
| 6. Testar uma busca vazia de resultados | Substitua o termo por `zzzinexistente999` e clique em **Buscar**. | A tela informa “Nenhuma publicação encontrada”. Os três indicadores ficam em zero e a paginação desaparece. |
| 7. Limpar os filtros | Clique em **Limpar**. | O campo de busca fica vazio, o autor volta a **Todos os autores** e a primeira página da coleção reaparece com 100 publicações no resumo. |
| 8. Ordenar os resultados | Em **Ordenar por**, escolha **Título: A–Z** e clique em **Buscar**. | Os cartões passam a seguir a ordem alfabética dos títulos. A quantidade de resultados permanece em 100. |
| 9. Testar falha e recuperação | Com a página aberta, ative o modo **Offline** na aba **Rede/Network** das ferramentas do navegador e clique em **Atualizar dados**. Depois, restaure a conexão e clique no mesmo botão. | Na primeira tentativa aparece uma mensagem de falha. Na segunda, a aplicação consulta a API novamente e volta a mostrar as publicações. |

API: https://jsonplaceholder.typicode.com/ — endpoints GET `/posts` e `/users`. Os dados são fictícios. O projeto implementa somente leitura.

Os PDFs fornecidos foram usados como referência dos conceitos estudados (fundamentos, funções, coleções ES6, DOM e formulários). Seus exercícios não foram tratados como requisitos adicionais do trabalho final.
