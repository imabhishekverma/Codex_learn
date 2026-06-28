import http from 'node:http';
import { initializeDatabase } from './database.js';
import { handleError, notFound, setCors } from './http.js';
import { route } from './routes.js';

const port = Number(process.env.PORT || 4000);

initializeDatabase();

const server = http.createServer(async (request, response) => {
  setCors(request, response);

  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

  try {
    const url = new URL(request.url, `http://${request.headers.host}`);
    const handled = await route(request, response, url);
    if (!handled) notFound(response);
  } catch (error) {
    handleError(response, error);
  }
});

server.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
