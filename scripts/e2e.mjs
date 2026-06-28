import { spawn } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const PORT = Number(process.env.E2E_PORT || 4100);
const BASE_URL = `http://127.0.0.1:${PORT}/api`;
const DB_PATH = resolve('data', `e2e-${PORT}.sqlite`);

let server;
let passed = 0;

function logStep(name) {
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

function sleep(ms) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options.headers
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Expected JSON from ${path}, received: ${text}`);
    }
  }

  return { status: response.status, data };
}

function expectStatus(result, status, name) {
  assert(result.status === status, `${name}: expected ${status}, got ${result.status}`);
  logStep(name);
}

async function waitForServer() {
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline) {
    try {
      const result = await request('/health');
      if (result.status === 200 && result.data.ok) return;
    } catch {
      // Keep waiting until the server opens its port.
    }
    await sleep(200);
  }

  throw new Error('Server did not become ready in time.');
}

function startServer() {
  server = spawn(process.execPath, ['--experimental-sqlite', 'server/src/index.js'], {
    cwd: resolve('.'),
    env: {
      ...process.env,
      PORT: String(PORT),
      DB_PATH
    },
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false
  });

  server.stdout.on('data', (chunk) => process.stdout.write(`[server] ${chunk}`));
  server.stderr.on('data', (chunk) => process.stderr.write(`[server] ${chunk}`));
}

async function stopServer() {
  if (!server || server.killed) return;

  const exited = new Promise((resolvePromise) => {
    server.once('exit', resolvePromise);
  });

  server.kill();
  await Promise.race([exited, sleep(3000)]);
}

async function cleanupDatabase() {
  for (const file of [DB_PATH, `${DB_PATH}-shm`, `${DB_PATH}-wal`]) {
    for (let attempt = 1; attempt <= 8; attempt += 1) {
      try {
        if (existsSync(file)) rmSync(file, { force: true });
        break;
      } catch (error) {
        if (attempt === 8) throw error;
        await sleep(250);
      }
    }
  }
}

async function run() {
  await cleanupDatabase();
  startServer();
  await waitForServer();
  logStep('server starts and health endpoint responds');

  const health = await request('/health');
  expectStatus(health, 200, 'GET /health returns 200');
  assert(health.data.ok === true, 'health payload should contain ok=true');

  const games = await request('/games');
  expectStatus(games, 200, 'GET /games returns 200');
  assert(games.data.games.length >= 200, 'seeded catalog should contain at least 200 games');
  assert(games.data.games.every((game) => game.priceCents > 0), 'all games should have prices');
  assert(games.data.games.every((game) => game.imageUrl.startsWith('/covers/')), 'all games should use static cover image paths');
  logStep('catalog contains seeded games with prices');
  const categoryCounts = games.data.games.reduce((counts, game) => {
    counts[game.genre] = (counts[game.genre] || 0) + 1;
    return counts;
  }, {});
  assert(Object.keys(categoryCounts).length >= 10, 'catalog should contain at least 10 categories');
  assert(
    Object.values(categoryCounts).every((count) => count >= 20),
    'every seeded category should contain at least 20 games'
  );
  logStep('catalog contains at least 20 games per category');
  assert(
    games.data.games.every((game) =>
      game.pcMinimum &&
      game.pcRecommended &&
      game.playstationRequirements &&
      game.platforms &&
      Number.isInteger(game.popularityRank) &&
      Number.isInteger(game.downloads) &&
      game.downloads > 0
    ),
    'all games should include platform requirements and download counts'
  );
  logStep('catalog includes platform requirements and download counts');
  const firstGame = games.data.games[0];
  const secondGame = games.data.games.find((game) => game.id !== firstGame.id);

  const guest = await request('/me');
  expectStatus(guest, 200, 'GET /me works for guests');
  assert(guest.data.user === null, 'guest user should be null');

  const guestCart = await request('/cart');
  expectStatus(guestCart, 401, 'guest cannot read cart');

  const invalidUsername = await request('/auth/register', {
    method: 'POST',
    body: { username: 'ab', email: 'short@example.com', password: 'Strong#123' }
  });
  expectStatus(invalidUsername, 400, 'registration rejects short username');

  const longUsername = await request('/auth/register', {
    method: 'POST',
    body: { username: 'a'.repeat(51), email: 'long@example.com', password: 'Strong#123' }
  });
  expectStatus(longUsername, 400, 'registration rejects username longer than 50 characters');

  const invalidEmail = await request('/auth/register', {
    method: 'POST',
    body: { username: 'validuser', email: 'not-an-email', password: 'Strong#123' }
  });
  expectStatus(invalidEmail, 400, 'registration rejects invalid email');

  const weakPassword = await request('/auth/register', {
    method: 'POST',
    body: { username: 'weakuser', email: 'weak@example.com', password: 'abc123' }
  });
  expectStatus(weakPassword, 400, 'registration rejects weak password');
  assert(
    weakPassword.data.error.includes('one uppercase letter') &&
      weakPassword.data.error.includes('one special character'),
    'weak password response should describe missing requirements'
  );
  logStep('weak password error explains missing requirements');

  const userEmail = `buyer-${Date.now()}@example.com`;
  const register = await request('/auth/register', {
    method: 'POST',
    body: { username: 'buyerone', email: userEmail, password: 'Strong#123' }
  });
  expectStatus(register, 201, 'registration accepts strong password');
  assert(register.data.token, 'registration should return a session token');
  assert(register.data.user.email === userEmail, 'registration should return public user data');
  assert(!('password_hash' in register.data.user), 'registration response should not expose password hash');
  logStep('registration returns safe public user payload');

  const duplicate = await request('/auth/register', {
    method: 'POST',
    body: { username: 'buyerone', email: userEmail, password: 'Strong#123' }
  });
  expectStatus(duplicate, 409, 'registration rejects duplicate username or email');

  const me = await request('/me', { token: register.data.token });
  expectStatus(me, 200, 'authenticated GET /me returns 200');
  assert(me.data.user.username === 'buyerone', 'authenticated user should match registered account');

  const badLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: userEmail, password: 'Wrong#123' }
  });
  expectStatus(badLogin, 401, 'login rejects wrong password');

  const login = await request('/auth/login', {
    method: 'POST',
    body: { email: userEmail, password: 'Strong#123' }
  });
  expectStatus(login, 200, 'login accepts correct password');
  assert(login.data.token, 'login should return a token');
  const token = login.data.token;

  const emptyCart = await request('/cart', { token });
  expectStatus(emptyCart, 200, 'authenticated cart starts empty');
  assert(emptyCart.data.count === 0 && emptyCart.data.items.length === 0, 'new cart should be empty');

  const missingGame = await request('/cart', {
    method: 'POST',
    token,
    body: { gameId: 999999 }
  });
  expectStatus(missingGame, 404, 'cart rejects missing game id');

  const firstAdd = await request('/cart', {
    method: 'POST',
    token,
    body: { gameId: firstGame.id }
  });
  expectStatus(firstAdd, 200, 'cart accepts first game add');
  assert(
    firstAdd.data.count === 1 && firstAdd.data.totalCents === firstGame.priceCents,
    'cart total after first add is correct'
  );

  const secondAdd = await request('/cart', {
    method: 'POST',
    token,
    body: { gameId: firstGame.id }
  });
  expectStatus(secondAdd, 200, 'cart increments existing game quantity');
  assert(secondAdd.data.count === 2 && secondAdd.data.items[0].quantity === 2, 'duplicate add should increment quantity');

  const addSecondGame = await request('/cart', {
    method: 'POST',
    token,
    body: { gameId: secondGame.id }
  });
  expectStatus(addSecondGame, 200, 'cart accepts a second game');
  assert(
    addSecondGame.data.count === 3 &&
      addSecondGame.data.totalCents === firstGame.priceCents * 2 + secondGame.priceCents,
    'cart total after two games is correct'
  );

  const updateQuantity = await request(`/cart/${firstGame.id}`, {
    method: 'PATCH',
    token,
    body: { quantity: 3 }
  });
  expectStatus(updateQuantity, 200, 'cart quantity can be updated');
  assert(
    updateQuantity.data.count === 4 &&
      updateQuantity.data.totalCents === firstGame.priceCents * 3 + secondGame.priceCents,
    'cart total after quantity update is correct'
  );

  const removeSecondGame = await request(`/cart/${secondGame.id}`, {
    method: 'DELETE',
    token
  });
  expectStatus(removeSecondGame, 200, 'cart item can be deleted');
  assert(
    removeSecondGame.data.count === 3 && removeSecondGame.data.totalCents === firstGame.priceCents * 3,
    'cart total after delete is correct'
  );

  const checkout = await request('/orders/checkout', {
    method: 'POST',
    token
  });
  expectStatus(checkout, 201, 'checkout creates an order');
  assert(checkout.data.orderId > 0, 'checkout should return an order id');
  assert(checkout.data.cart.count === 0, 'checkout should clear cart');

  const orders = await request('/orders', { token });
  expectStatus(orders, 200, 'orders endpoint returns order history');
  assert(orders.data.orders.length === 1, 'order history should contain one order');
  assert(orders.data.orders[0].totalCents === firstGame.priceCents * 3, 'order total should match checked out cart');
  assert(orders.data.orders[0].items[0].quantity === 3, 'order item quantity should be preserved');
  logStep('checkout preserves order total and item quantity');

  const emptyCheckout = await request('/orders/checkout', {
    method: 'POST',
    token
  });
  expectStatus(emptyCheckout, 400, 'checkout rejects an empty cart');

  const logout = await request('/auth/logout', {
    method: 'POST',
    token
  });
  expectStatus(logout, 200, 'logout succeeds');

  const loggedOutCart = await request('/cart', { token });
  expectStatus(loggedOutCart, 401, 'logged-out token cannot access cart');

  console.log(`\n${passed} e2e checks passed.`);
}

run()
  .catch((error) => {
    console.error(`\nE2E failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await stopServer();
    await cleanupDatabase();
  });
