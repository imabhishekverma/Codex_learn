import { db } from './database.js';
import {
  createSession,
  deleteSession,
  getUserFromToken,
  hashPassword,
  publicUser,
  verifyPassword
} from './auth.js';
import { getBearerToken, readJson, sendJson } from './http.js';
import { getPasswordStatus } from '../../shared/passwordRules.js';

export async function route(request, response, url) {
  const user = getUserFromToken(getBearerToken(request));
  const method = request.method;
  const path = url.pathname;

  if (method === 'GET' && path === '/api/health') {
    return sendJson(response, 200, { ok: true });
  }

  if (method === 'GET' && path === '/api/games') {
    const games = db.prepare(`
      SELECT * FROM games
      ORDER BY
        genre ASC,
        CASE WHEN popularity_rank > 0 THEN popularity_rank ELSE 999 END ASC,
        title ASC
    `).all().map(formatGame);
    return sendJson(response, 200, { games });
  }

  if (method === 'GET' && path === '/api/me') {
    return sendJson(response, 200, { user: publicUser(user) });
  }

  if (method === 'POST' && path === '/api/auth/register') {
    const body = await readJson(request);
    validateRegister(body);

    const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(
      body.username.trim(),
      body.email.trim().toLowerCase()
    );
    if (existing) {
      return sendJson(response, 409, { error: 'Username or email is already registered.' });
    }

    const password = await hashPassword(body.password);
    const result = db.prepare(`
      INSERT INTO users (username, email, password_hash, salt)
      VALUES (?, ?, ?, ?)
    `).run(body.username.trim(), body.email.trim().toLowerCase(), password.hash, password.salt);

    const session = createSession(Number(result.lastInsertRowid));
    const createdUser = db.prepare('SELECT id, username, email, created_at FROM users WHERE id = ?').get(
      Number(result.lastInsertRowid)
    );

    return sendJson(response, 201, { user: publicUser(createdUser), ...session });
  }

  if (method === 'POST' && path === '/api/auth/login') {
    const body = await readJson(request);
    if (!body.email || !body.password) {
      return sendJson(response, 400, { error: 'Email and password are required.' });
    }

    const found = db.prepare('SELECT * FROM users WHERE email = ?').get(
      String(body.email).trim().toLowerCase()
    );
    const valid = found && await verifyPassword(body.password, found.salt, found.password_hash);
    if (!valid) {
      return sendJson(response, 401, { error: 'Invalid email or password.' });
    }

    const session = createSession(found.id);
    return sendJson(response, 200, { user: publicUser(found), ...session });
  }

  if (method === 'POST' && path === '/api/auth/logout') {
    deleteSession(getBearerToken(request));
    return sendJson(response, 200, { ok: true });
  }

  if (path.startsWith('/api/cart')) {
    requireUser(user);
    return handleCartRoute(request, response, path, user);
  }

  if (path.startsWith('/api/orders')) {
    requireUser(user);
    return handleOrderRoute(request, response, path, user);
  }

  return false;
}

async function handleCartRoute(request, response, path, user) {
  if (request.method === 'GET' && path === '/api/cart') {
    return sendJson(response, 200, getCart(user.id));
  }

  if (request.method === 'POST' && path === '/api/cart') {
    const body = await readJson(request);
    const gameId = Number(body.gameId);
    ensureGame(gameId);

    db.prepare(`
      INSERT INTO carts (user_id, game_id, quantity)
      VALUES (?, ?, 1)
      ON CONFLICT(user_id, game_id) DO UPDATE SET
        quantity = quantity + 1,
        updated_at = CURRENT_TIMESTAMP
    `).run(user.id, gameId);

    return sendJson(response, 200, getCart(user.id));
  }

  const itemMatch = path.match(/^\/api\/cart\/(\d+)$/);
  if (!itemMatch) return false;

  const gameId = Number(itemMatch[1]);

  if (request.method === 'PATCH') {
    const body = await readJson(request);
    const quantity = Math.max(0, Number(body.quantity || 0));

    if (quantity === 0) {
      db.prepare('DELETE FROM carts WHERE user_id = ? AND game_id = ?').run(user.id, gameId);
    } else {
      ensureGame(gameId);
      db.prepare(`
        UPDATE carts
        SET quantity = ?, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ? AND game_id = ?
      `).run(quantity, user.id, gameId);
    }

    return sendJson(response, 200, getCart(user.id));
  }

  if (request.method === 'DELETE') {
    db.prepare('DELETE FROM carts WHERE user_id = ? AND game_id = ?').run(user.id, gameId);
    return sendJson(response, 200, getCart(user.id));
  }

  return false;
}

async function handleOrderRoute(request, response, path, user) {
  if (request.method === 'GET' && path === '/api/orders') {
    const orders = db.prepare(`
      SELECT * FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(user.id).map((order) => ({
      id: order.id,
      totalCents: order.total_cents,
      createdAt: order.created_at,
      items: db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(order.id)
        .map((item) => ({
          id: item.id,
          gameId: item.game_id,
          title: item.title,
          priceCents: item.price_cents,
          quantity: item.quantity
        }))
    }));

    return sendJson(response, 200, { orders });
  }

  if (request.method === 'POST' && path === '/api/orders/checkout') {
    const cart = getCart(user.id);
    if (cart.items.length === 0) {
      return sendJson(response, 400, { error: 'Your cart is empty.' });
    }

    db.exec('BEGIN');
    try {
      const orderResult = db.prepare('INSERT INTO orders (user_id, total_cents) VALUES (?, ?)').run(
        user.id,
        cart.totalCents
      );
      const orderId = Number(orderResult.lastInsertRowid);
      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, game_id, title, price_cents, quantity)
        VALUES (?, ?, ?, ?, ?)
      `);

      for (const item of cart.items) {
        insertItem.run(orderId, item.game.id, item.game.title, item.game.priceCents, item.quantity);
      }

      db.prepare('DELETE FROM carts WHERE user_id = ?').run(user.id);
      db.exec('COMMIT');
      return sendJson(response, 201, { orderId, cart: getCart(user.id) });
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  return false;
}

function getCart(userId) {
  const items = db.prepare(`
    SELECT carts.quantity, games.*
    FROM carts
    JOIN games ON games.id = carts.game_id
    WHERE carts.user_id = ?
    ORDER BY carts.updated_at DESC
  `).all(userId).map((row) => ({
    quantity: row.quantity,
    subtotalCents: row.quantity * row.price_cents,
    game: formatGame(row)
  }));

  return {
    items,
    totalCents: items.reduce((sum, item) => sum + item.subtotalCents, 0),
    count: items.reduce((sum, item) => sum + item.quantity, 0)
  };
}

function formatGame(row) {
  return {
    id: row.id,
    title: row.title,
    studio: row.studio,
    genre: row.genre,
    description: row.description,
    priceCents: row.price_cents,
    imageUrl: row.image_url,
    rating: row.rating,
    pcMinimum: row.pc_minimum,
    pcRecommended: row.pc_recommended,
    playstationRequirements: row.playstation_requirements,
    downloads: row.downloads,
    popularityRank: row.popularity_rank,
    platforms: row.platforms
  };
}

function ensureGame(gameId) {
  if (!Number.isInteger(gameId)) {
    const error = new Error('Valid gameId is required.');
    error.status = 400;
    throw error;
  }

  const game = db.prepare('SELECT id FROM games WHERE id = ?').get(gameId);
  if (!game) {
    const error = new Error('Game not found.');
    error.status = 404;
    throw error;
  }
}

function requireUser(user) {
  if (user) return;
  const error = new Error('You must be logged in for this action.');
  error.status = 401;
  throw error;
}

function validateRegister(body) {
  const username = String(body.username || '').trim();
  const email = String(body.email || '').trim();
  const password = String(body.password || '');

  if (username.length < 3) {
    const error = new Error('Username must be at least 3 characters.');
    error.status = 400;
    throw error;
  }

  if (username.length > 50) {
    const error = new Error('Username must be 50 characters or fewer.');
    error.status = 400;
    throw error;
  }

  if (!email.includes('@')) {
    const error = new Error('A valid email is required.');
    error.status = 400;
    throw error;
  }

  const passwordStatus = getPasswordStatus(password);
  if (!passwordStatus.valid) {
    const missing = passwordStatus.checks
      .filter((check) => !check.valid)
      .map((check) => check.label.toLowerCase());
    const error = new Error(`Password is too weak. Missing: ${missing.join(', ')}.`);
    error.status = 400;
    throw error;
  }
}
