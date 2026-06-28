import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { db } from './database.js';

const scrypt = promisify(scryptCallback);
const TOKEN_BYTES = 32;
const SESSION_DAYS = 7;

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return { hash: key.toString('hex'), salt };
}

export async function verifyPassword(password, salt, expectedHash) {
  const key = await scrypt(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  return key.length === expected.length && timingSafeEqual(key, expected);
}

export function createSession(userId) {
  const token = randomBytes(TOKEN_BYTES).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();

  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    userId,
    expiresAt
  );

  return { token, expiresAt };
}

export function deleteSession(token) {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function getUserFromToken(token) {
  if (!token) return null;

  const row = db.prepare(`
    SELECT users.id, users.username, users.email, users.created_at
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token = ? AND sessions.expires_at > CURRENT_TIMESTAMP
  `).get(token);

  return row || null;
}

export function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    createdAt: user.created_at
  };
}
