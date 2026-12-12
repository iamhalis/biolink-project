import { createClient } from '@libsql/client';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbUrl = process.env.TURSO_DATABASE_URL;
let dbAuthToken = process.env.TURSO_AUTH_TOKEN;

if (!dbUrl) {
  if (process.env.VERCEL) {
    dbUrl = 'file:/tmp/database.sqlite';
  } else {
    const localDbPath = path.resolve(__dirname, '../../database.sqlite');
    dbUrl = `file:${localDbPath.replace(/\\/g, '/')}`;
  }
}

export const db = createClient({
  url: dbUrl,
  authToken: dbAuthToken
});

let isInitialized = false;

export async function initDb() {
  if (isInitialized) return;
  await db.batch([
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      bio TEXT DEFAULT 'Welcome to my profile',
      avatar_url TEXT DEFAULT 'https://api.dicebear.com/7.x/bottts/svg?seed=avatar',
      avatar_decoration TEXT DEFAULT 'none',
      is_activated INTEGER DEFAULT 0,
      bg_type TEXT DEFAULT 'color',
      bg_color TEXT DEFAULT '#c2b6a6',
      bg_gradient_end TEXT DEFAULT '#8c7d6b',
      bg_gradient_angle INTEGER DEFAULT 135,
      bg_image_url TEXT DEFAULT '',
      bg_blur INTEGER DEFAULT 0,
      bg_overlay INTEGER DEFAULT 20,
      card_type TEXT DEFAULT 'color',
      card_color TEXT DEFAULT '#faecd9',
      card_gradient_end TEXT DEFAULT '#e7cfa9',
      card_gradient_angle INTEGER DEFAULT 180,
      card_opacity INTEGER DEFAULT 100,
      card_blur INTEGER DEFAULT 12,
      card_width INTEGER DEFAULT 448,
      card_padding INTEGER DEFAULT 24,
      card_gap INTEGER DEFAULT 12,
      card_radius INTEGER DEFAULT 38,
      text_color TEXT DEFAULT '#1c1917',
      music_url TEXT DEFAULT '',
      music_title TEXT DEFAULT '',
      music_volume INTEGER DEFAULT 50,
      music_splash INTEGER DEFAULT 1,
      card_tilt_enabled INTEGER DEFAULT 1,
      card_tilt_angle INTEGER DEFAULT 14,
      cursor_effect TEXT DEFAULT 'none',
      views INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      subtitle TEXT DEFAULT '',
      icon TEXT DEFAULT '',
      type TEXT DEFAULT 'link',
      clicks INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS redeem_keys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      is_used INTEGER DEFAULT 0,
      used_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ]);

  const userMigrations = [
    "ALTER TABLE users ADD COLUMN bg_type TEXT DEFAULT 'color'",
    "ALTER TABLE users ADD COLUMN bg_color TEXT DEFAULT '#c2b6a6'",
    "ALTER TABLE users ADD COLUMN bg_gradient_end TEXT DEFAULT '#8c7d6b'",
    "ALTER TABLE users ADD COLUMN bg_gradient_angle INTEGER DEFAULT 135",
    "ALTER TABLE users ADD COLUMN bg_image_url TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN bg_blur INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN bg_overlay INTEGER DEFAULT 20",
    "ALTER TABLE users ADD COLUMN card_type TEXT DEFAULT 'color'",
    "ALTER TABLE users ADD COLUMN card_color TEXT DEFAULT '#faecd9'",
    "ALTER TABLE users ADD COLUMN card_gradient_end TEXT DEFAULT '#e7cfa9'",
    "ALTER TABLE users ADD COLUMN card_gradient_angle INTEGER DEFAULT 180",
    "ALTER TABLE users ADD COLUMN card_opacity INTEGER DEFAULT 100",
    "ALTER TABLE users ADD COLUMN card_blur INTEGER DEFAULT 12",
    "ALTER TABLE users ADD COLUMN card_width INTEGER DEFAULT 448",
    "ALTER TABLE users ADD COLUMN card_padding INTEGER DEFAULT 24",
    "ALTER TABLE users ADD COLUMN card_gap INTEGER DEFAULT 12",
    "ALTER TABLE users ADD COLUMN card_radius INTEGER DEFAULT 38",
    "ALTER TABLE users ADD COLUMN text_color TEXT DEFAULT '#1c1917'",
    "ALTER TABLE users ADD COLUMN music_url TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN music_title TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN music_volume INTEGER DEFAULT 50",
    "ALTER TABLE users ADD COLUMN music_splash INTEGER DEFAULT 1",
    "ALTER TABLE users ADD COLUMN views INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN avatar_decoration TEXT DEFAULT 'none'",
    "ALTER TABLE users ADD COLUMN card_tilt_enabled INTEGER DEFAULT 1",
    "ALTER TABLE users ADD COLUMN card_tilt_angle INTEGER DEFAULT 14",
    "ALTER TABLE users ADD COLUMN cursor_effect TEXT DEFAULT 'none'"
  ];

  for (const sql of userMigrations) {
    try {
      await db.execute(sql);
    } catch (e) {}
  }

  const linkMigrations = [
    "ALTER TABLE links ADD COLUMN subtitle TEXT DEFAULT ''",
    "ALTER TABLE links ADD COLUMN icon TEXT DEFAULT ''",
    "ALTER TABLE links ADD COLUMN type TEXT DEFAULT 'link'",
    "ALTER TABLE links ADD COLUMN is_active INTEGER DEFAULT 1"
  ];

  for (const sql of linkMigrations) {
    try {
      await db.execute(sql);
    } catch (e) {}
  }

  isInitialized = true;
}

export async function getUserByUsername(username) {
  await initDb();
  const result = await db.execute({
    sql: 'SELECT * FROM users WHERE username = ?',
    args: [username.toLowerCase().trim()]
  });
  return result.rows[0] || null;
}

export async function getUserById(id) {
  await initDb();
  const result = await db.execute({
    sql: 'SELECT * FROM users WHERE id = ?',
    args: [id]
  });
  return result.rows[0] || null;
}

export async function createUser(username, passwordHash) {
  await initDb();
  const result = await db.execute({
    sql: 'INSERT INTO users (username, password_hash) VALUES (?, ?)',
    args: [username.toLowerCase().trim(), passwordHash]
  });
  return result.lastInsertRowid;
}

export async function updateUserProfile(id, { bio, avatar_url, avatar_decoration }) {
  await initDb();
  await db.execute({
    sql: 'UPDATE users SET bio = COALESCE(?, bio), avatar_url = COALESCE(?, avatar_url), avatar_decoration = COALESCE(?, avatar_decoration) WHERE id = ?',
    args: [
      bio !== undefined ? bio : null,
      avatar_url !== undefined ? avatar_url : null,
      avatar_decoration !== undefined ? avatar_decoration : null,
      id
    ]
  });
}

export async function updateUserAppearance(id, data) {
  await initDb();
  await db.execute({
    sql: `UPDATE users SET
      bg_type = ?,
      bg_color = ?,
      bg_gradient_end = ?,
      bg_gradient_angle = ?,
      bg_image_url = ?,
      bg_blur = ?,
      bg_overlay = ?,
      card_type = ?,
      card_color = ?,
      card_gradient_end = ?,
      card_gradient_angle = ?,
      card_opacity = ?,
      card_blur = ?,
      card_width = ?,
      card_padding = ?,
      card_gap = ?,
      card_radius = ?,
      text_color = ?,
      music_url = ?,
      music_title = ?,
      music_volume = ?,
      music_splash = ?,
      avatar_decoration = ?,
      card_tilt_enabled = ?,
      card_tilt_angle = ?,
      cursor_effect = ?
    WHERE id = ?`,
    args: [
      data.bg_type,
      data.bg_color,
      data.bg_gradient_end,
      data.bg_gradient_angle,
      data.bg_image_url,
      data.bg_blur,
      data.bg_overlay,
      data.card_type,
      data.card_color,
      data.card_gradient_end,
      data.card_gradient_angle,
      data.card_opacity,
      data.card_blur,
      data.card_width,
      data.card_padding,
      data.card_gap,
      data.card_radius,
      data.text_color,
      data.music_url,
      data.music_title,
      data.music_volume,
      data.music_splash,
      data.avatar_decoration || 'none',
      data.card_tilt_enabled ? 1 : 0,
      data.card_tilt_angle ?? 14,
      data.cursor_effect || 'none',
      id
    ]
  });
}

export async function activateUserWithKey(key, userId) {
  await initDb();
  const keyRecord = await db.execute({
    sql: 'SELECT * FROM redeem_keys WHERE code = ? AND is_used = 0',
    args: [key.trim()]
  });
  const row = keyRecord.rows[0];
  if (!row) {
    throw new Error('Key không hợp lệ hoặc đã qua sử dụng.');
  }

  await db.batch([
    {
      sql: 'UPDATE redeem_keys SET is_used = 1, used_by = ? WHERE id = ?',
      args: [userId, row.id]
    },
    {
      sql: 'UPDATE users SET is_activated = 1 WHERE id = ?',
      args: [userId]
    }
  ]);
  return true;
}

export async function createRedeemKey(code) {
  await initDb();
  await db.execute({
    sql: 'INSERT INTO redeem_keys (code) VALUES (?)',
    args: [code]
  });
}

export async function createRedeemKeys(codes) {
  await initDb();
  if (!Array.isArray(codes) || codes.length === 0) return [];
  const statements = codes.map(code => ({
    sql: 'INSERT INTO redeem_keys (code) VALUES (?)',
    args: [code]
  }));
  await db.batch(statements);
  return codes;
}

export async function incrementUserViews(id) {
  await initDb();
  await db.execute({
    sql: 'UPDATE users SET views = COALESCE(views, 0) + 1 WHERE id = ?',
    args: [id]
  });
}

export async function resetUserViews(id) {
  await initDb();
  await db.execute({
    sql: 'UPDATE users SET views = 0 WHERE id = ?',
    args: [id]
  });
}

export async function getLinksByUserId(userId) {
  await initDb();
  const result = await db.execute({
    sql: 'SELECT * FROM links WHERE user_id = ? ORDER BY sort_order ASC, id ASC',
    args: [userId]
  });
  return result.rows;
}

export async function getActiveLinksByUserId(userId) {
  await initDb();
  const result = await db.execute({
    sql: 'SELECT * FROM links WHERE user_id = ? AND COALESCE(is_active, 1) = 1 ORDER BY sort_order ASC, id ASC',
    args: [userId]
  });
  return result.rows;
}

export async function addLink(userId, title, url, subtitle = '', icon = '', type = 'link') {
  await initDb();
  const maxResult = await db.execute({
    sql: 'SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM links WHERE user_id = ?',
    args: [userId]
  });
  const nextOrder = Number(maxResult.rows[0]?.max_order ?? -1) + 1;
  await db.execute({
    sql: 'INSERT INTO links (user_id, title, url, subtitle, icon, type, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
    args: [userId, title.trim(), url.trim(), (subtitle || '').trim(), (icon || '').trim(), type || 'link', nextOrder]
  });
}

export async function updateLink(linkId, userId, { title, url, subtitle = '', icon = '', type = 'link', is_active = 1 }) {
  await initDb();
  await db.execute({
    sql: `UPDATE links
      SET title = ?, url = ?, subtitle = ?, icon = ?, type = ?, is_active = ?
      WHERE id = ? AND user_id = ?`,
    args: [
      title.trim(),
      url.trim(),
      (subtitle || '').trim(),
      (icon || '').trim(),
      type === 'social' ? 'social' : 'link',
      is_active ? 1 : 0,
      linkId,
      userId
    ]
  });
}

export async function toggleLinkActive(linkId, userId) {
  await initDb();
  await db.execute({
    sql: 'UPDATE links SET is_active = CASE WHEN COALESCE(is_active, 1) = 1 THEN 0 ELSE 1 END WHERE id = ? AND user_id = ?',
    args: [linkId, userId]
  });
}

export async function resetLinkClicks(linkId, userId) {
  await initDb();
  await db.execute({
    sql: 'UPDATE links SET clicks = 0 WHERE id = ? AND user_id = ?',
    args: [linkId, userId]
  });
}

export async function resetAllLinkClicks(userId) {
  await initDb();
  await db.execute({
    sql: 'UPDATE links SET clicks = 0 WHERE user_id = ?',
    args: [userId]
  });
}

export async function moveLinkOrder(linkId, userId, direction) {
  await initDb();
  const links = await getLinksByUserId(userId);
  const index = links.findIndex(item => Number(item.id) === Number(linkId));
  if (index === -1) return false;

  const targetIndex = direction === 'up' ? index - 1 : direction === 'down' ? index + 1 : -1;
  if (targetIndex < 0 || targetIndex >= links.length) return false;

  const reordered = [...links];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, moved);

  const statements = reordered.map((item, idx) => ({
    sql: 'UPDATE links SET sort_order = ? WHERE id = ? AND user_id = ?',
    args: [idx, item.id, userId]
  }));
  await db.batch(statements);
  return true;
}

export async function deleteLink(linkId, userId) {
  await initDb();
  await db.execute({
    sql: 'DELETE FROM links WHERE id = ? AND user_id = ?',
    args: [linkId, userId]
  });
}

export async function syncUserLinks(userId, links = []) {
  await initDb();
  const existing = await getLinksByUserId(userId);
  const existingMap = new Map(existing.map(row => [Number(row.id), row]));
  const keptIds = new Set();
  const statements = [];

  links.forEach((item, idx) => {
    const numId = Number(item.id);
    if (Number.isInteger(numId) && numId > 0 && existingMap.has(numId) && !keptIds.has(numId)) {
      keptIds.add(numId);
      statements.push({
        sql: `UPDATE links
          SET title = ?, url = ?, subtitle = ?, icon = ?, type = ?, is_active = ?, sort_order = ?
          WHERE id = ? AND user_id = ?`,
        args: [
          item.title,
          item.url,
          item.subtitle,
          item.icon,
          item.type,
          item.is_active ? 1 : 0,
          idx,
          numId,
          userId
        ]
      });
    } else {
      statements.push({
        sql: `INSERT INTO links (user_id, title, url, subtitle, icon, type, sort_order, is_active)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          userId,
          item.title,
          item.url,
          item.subtitle,
          item.icon,
          item.type,
          idx,
          item.is_active ? 1 : 0
        ]
      });
    }
  });

  existing.forEach(row => {
    const rowId = Number(row.id);
    if (!keptIds.has(rowId)) {
      statements.push({
        sql: 'DELETE FROM links WHERE id = ? AND user_id = ?',
        args: [rowId, userId]
      });
    }
  });

  if (statements.length > 0) {
    await db.batch(statements);
  }

  return await getLinksByUserId(userId);
}

export async function getLinkById(linkId) {
  await initDb();
  const result = await db.execute({
    sql: 'SELECT * FROM links WHERE id = ?',
    args: [linkId]
  });
  return result.rows[0] || null;
}

export async function incrementLinkClicks(linkId) {
  await initDb();
  await db.execute({
    sql: 'UPDATE links SET clicks = clicks + 1 WHERE id = ?',
    args: [linkId]
  });
}

export async function checkKeyValidity(key) {
  await initDb();
  const code = (key || '').trim().toUpperCase();
  const result = await db.execute({
    sql: 'SELECT * FROM redeem_keys WHERE code = ?',
    args: [code]
  });
  const row = result.rows[0];
  if (!row) {
    return { valid: false, error: 'Key không tồn tại trên hệ thống.' };
  }
  if (row.is_used) {
    return { valid: false, error: 'Key này đã được sử dụng trước đó.' };
  }
  return { valid: true, key: row.code };
}

export async function redeemKeyForExternalApp(key, appIdentifier = 'Halios') {
  await initDb();
  const code = (key || '').trim().toUpperCase();
  const result = await db.execute({
    sql: 'SELECT * FROM redeem_keys WHERE code = ? AND is_used = 0',
    args: [code]
  });
  const row = result.rows[0];
  if (!row) {
    throw new Error('Key không hợp lệ hoặc đã qua sử dụng.');
  }
  await db.execute({
    sql: 'UPDATE redeem_keys SET is_used = 1, used_by = ? WHERE id = ?',
    args: [appIdentifier, row.id]
  });
  return true;
}

