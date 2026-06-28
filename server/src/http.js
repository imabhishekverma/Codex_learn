export async function readJson(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    const error = new Error('Request body must be valid JSON.');
    error.status = 400;
    throw error;
  }
}

export function sendJson(response, status, payload) {
  response.writeHead(status, {
    'Content-Type': 'application/json'
  });
  response.end(JSON.stringify(payload));
  return true;
}

export function setCors(request, response) {
  const origin = request.headers.origin || '*';
  response.setHeader('Access-Control-Allow-Origin', origin);
  response.setHeader('Vary', 'Origin');
  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export function getBearerToken(request) {
  const header = request.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice('Bearer '.length).trim();
}

export function notFound(response) {
  sendJson(response, 404, { error: 'Route not found.' });
}

export function handleError(response, error) {
  const status = error.status || 500;
  const message = status === 500 ? 'Unexpected server error.' : error.message;
  if (status === 500) console.error(error);
  sendJson(response, status, { error: message });
}
