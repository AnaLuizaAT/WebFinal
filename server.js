import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const root = process.cwd();
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
    if (!file.startsWith(root + sep)) throw new Error('Invalid path');
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': `${types[extname(file)] ?? 'application/octet-stream'}; charset=utf-8` });
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end('Arquivo não encontrado');
  }
});

const port = Number(process.env.PORT ?? 3000);
server.on('listening', () => {
  console.log(`Abra http://127.0.0.1:${server.address().port}`);
});
server.once('error', (error) => {
  if (error.code === 'EADDRINUSE' && process.env.PORT === undefined) {
    console.log(`Porta ${port} ocupada. Procurando uma porta livre…`);
    server.listen(0, '127.0.0.1');
    return;
  }
  console.error(`Falha ao iniciar o servidor na porta ${port}: ${error.message}`);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1');
