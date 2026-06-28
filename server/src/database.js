import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { gameCatalog } from './gameCatalog.js';

const dbPath = resolve(process.env.DB_PATH || 'data/marketplace.sqlite');
mkdirSync(dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON');

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      studio TEXT NOT NULL,
      genre TEXT NOT NULL,
      description TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 0,
      pc_minimum TEXT NOT NULL DEFAULT '',
      pc_recommended TEXT NOT NULL DEFAULT '',
      playstation_requirements TEXT NOT NULL DEFAULT '',
      downloads INTEGER NOT NULL DEFAULT 0,
      popularity_rank INTEGER NOT NULL DEFAULT 0,
      platforms TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS carts (
      user_id INTEGER NOT NULL,
      game_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, game_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      game_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (game_id) REFERENCES games(id)
    );
  `);

  ensureGameMetadataColumns();
  syncGameCatalog();
}

function ensureGameMetadataColumns() {
  const columns = db.prepare('PRAGMA table_info(games)').all().map((column) => column.name);
  const additions = [
    ['pc_minimum', "TEXT NOT NULL DEFAULT ''"],
    ['pc_recommended', "TEXT NOT NULL DEFAULT ''"],
    ['playstation_requirements', "TEXT NOT NULL DEFAULT ''"],
    ['downloads', 'INTEGER NOT NULL DEFAULT 0'],
    ['popularity_rank', 'INTEGER NOT NULL DEFAULT 0'],
    ['platforms', "TEXT NOT NULL DEFAULT ''"]
  ];

  for (const [name, definition] of additions) {
    if (!columns.includes(name)) {
      db.exec(`ALTER TABLE games ADD COLUMN ${name} ${definition}`);
    }
  }
}

function syncGameCatalog() {
  const games = gameCatalog();
  const findGame = db.prepare('SELECT id FROM games WHERE title = ? AND genre = ?');

  const insert = db.prepare(`
    INSERT INTO games (
      title,
      studio,
      genre,
      description,
      price_cents,
      image_url,
      rating,
      pc_minimum,
      pc_recommended,
      playstation_requirements,
      downloads,
      popularity_rank,
      platforms
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const update = db.prepare(`
    UPDATE games
    SET
      studio = ?,
      genre = ?,
      description = ?,
      price_cents = ?,
      image_url = ?,
      rating = ?,
      pc_minimum = ?,
      pc_recommended = ?,
      playstation_requirements = ?,
      downloads = ?,
      popularity_rank = ?,
      platforms = ?
    WHERE id = ?
  `);

  for (const game of games) {
    const existing = findGame.get(game.title, game.genre);
    const values = [
      game.studio,
      game.genre,
      game.description,
      game.price_cents,
      game.image_url,
      game.rating,
      game.pc_minimum,
      game.pc_recommended,
      game.playstation_requirements,
      game.downloads,
      game.popularity_rank,
      game.platforms
    ];

    if (existing) update.run(...values, existing.id);
    else insert.run(game.title, ...values);
  }
}
