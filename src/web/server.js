import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { authMiddleware } from './middleware/auth.js';
import {
  initDb,
  getUserByUsername,
  getUserById,
  createUser,
  updateUserProfile,
  updateUserAppearance,
  incrementUserViews,
  resetUserViews,
  activateUserWithKey,
  createRedeemKey,
  createRedeemKeys,
  checkKeyValidity,
  redeemKeyForExternalApp,
  getLinksByUserId,
  getActiveLinksByUserId,
  addLink,
  updateLink,
  toggleLinkActive,
  resetLinkClicks,
  resetAllLinkClicks,
  moveLinkOrder,
  deleteLink,
  syncUserLinks,
  getLinkById,
  incrementLinkClicks
} from './db.js';
import { getIconSvg, detectPlatform, SOCIAL_PRESETS } from './utils/icons.js';
import { buildThemeConfig, sanitizeAppearanceInput, THEME_PRESETS } from './utils/theme.js';
import { AVATAR_FRAMES, getAvatarFrameSvg, getAvatarFrameStyles } from './utils/avatarFrames.js';
import { getCardTiltScript } from './utils/cardTilt.js';
import { CURSOR_EFFECTS, getCursorEffectScript } from './utils/cursorEffects.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Nạp file .env từ thư mục gốc
dotenv.config({ path: path.join(__dirname, '../../.env') });

const JWT_SECRET = process.env.JWT_SECRET || 'biolink_super_secret_fallback_key_999';
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || 'hashx_internal_secret_key_99999';

// Khởi tạo database
initDb().catch(err => {
  console.error('Lỗi khởi tạo Database:', err);
});

const app = express();

// Đăng ký helper và presets cho EJS template
let appVersion = '1.1.0';
try {
  const pkgJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../../package.json'), 'utf8'));
  if (pkgJson && pkgJson.version) appVersion = pkgJson.version;
} catch {
  // giữ giá trị mặc định nếu không đọc được package.json
}
app.locals.APP_VERSION = appVersion;
app.locals.getIconSvg = getIconSvg;
app.locals.detectPlatform = detectPlatform;
app.locals.SOCIAL_PRESETS = SOCIAL_PRESETS;
app.locals.THEME_PRESETS = THEME_PRESETS;
app.locals.buildThemeConfig = buildThemeConfig;
app.locals.AVATAR_FRAMES = AVATAR_FRAMES;
app.locals.getAvatarFrameSvg = getAvatarFrameSvg;
app.locals.getAvatarFrameStyles = getAvatarFrameStyles;
app.locals.getCardTiltScript = getCardTiltScript;
app.locals.CURSOR_EFFECTS = CURSOR_EFFECTS;
app.locals.getCursorEffectScript = getCursorEffectScript;

// Trust proxy (cần thiết cho Vercel & rate limiter)
app.set('trust proxy', 1);

// Cấu hình CORS cho /api để các ứng dụng/web khác (như Halios) có thể gọi
app.use('/api', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Cấu hình Middleware & Views
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Thao tác quá thường xuyên, vui lòng thử lại sau ít phút.' }
});

const RESERVED_USERNAMES = [
  'login', 'register', 'dashboard', 'logout', 'redeem', 'click', 'api', 'admin', 'favicon.ico'
];

// Helper kiểm tra HTTPS
const isRequestSecure = (req) => {
  return req.secure || req.headers['x-forwarded-proto'] === 'https';
};

// Chuẩn hóa và kiểm tra URL http/https an toàn
const normalizeHttpUrl = (rawUrl) => {
  let clean = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!clean) return '';
  if (!/^https?:\/\//i.test(clean)) {
    clean = `https://${clean}`;
  }
  try {
    const parsed = new URL(clean);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
};

const wantsJsonResponse = (req) => {
  return req.headers['content-type']?.includes('application/json') || req.headers.accept?.includes('application/json');
};

const sendActionResult = (req, res, payload = { success: true }) => {
  if (wantsJsonResponse(req)) {
    return res.json(payload);
  }
  return res.redirect('/dashboard');
};

// ==================== ROUTES GIAO DIỆN & AUTH ====================

app.get('/', (req, res) => {
  const token = req.cookies?.token;
  if (token) {
    try {
      jwt.verify(token, JWT_SECRET);
      return res.redirect('/dashboard');
    } catch (e) {
      res.clearCookie('token');
    }
  }
  res.redirect('/login');
});

app.get('/login', (req, res) => {
  const token = req.cookies?.token;
  if (token) {
    try {
      jwt.verify(token, JWT_SECRET);
      return res.redirect('/dashboard');
    } catch (e) {
      res.clearCookie('token');
    }
  }
  res.render('login');
});

app.get('/register', (req, res) => {
  const token = req.cookies?.token;
  if (token) {
    try {
      jwt.verify(token, JWT_SECRET);
      return res.redirect('/dashboard');
    } catch (e) {
      res.clearCookie('token');
    }
  }
  res.render('login');
});

app.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
});

// Đăng ký
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const cleanUsername = (username || '').toLowerCase().trim();

    if (!cleanUsername || !/^[a-zA-Z0-9_-]{3,30}$/.test(cleanUsername)) {
      return res.status(400).json({ error: 'Tên người dùng từ 3-30 ký tự, chỉ gồm chữ cái, số, gạch ngang và gạch dưới.' });
    }

    if (RESERVED_USERNAMES.includes(cleanUsername)) {
      return res.status(400).json({ error: 'Tên người dùng này đã được bảo lưu, vui lòng chọn tên khác.' });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải từ 6 ký tự trở lên.' });
    }

    const existingUser = await getUserByUsername(cleanUsername);
    if (existingUser) {
      return res.status(400).json({ error: 'Tên người dùng đã tồn tại.' });
    }

    const hash = await bcrypt.hash(password, 10);
    await createUser(cleanUsername, hash);
    return res.status(201).json({ message: 'Đăng ký thành công' });
  } catch (err) {
    console.error('Lỗi đăng ký:', err);
    return res.status(500).json({ error: 'Lỗi máy chủ khi đăng ký.' });
  }
});

// Đăng nhập
app.post('/api/login', authLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    const cleanUsername = (username || '').toLowerCase().trim();

    const user = await getUserByUsername(cleanUsername);
    if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
      return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không chính xác.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, is_activated: user.is_activated },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: isRequestSecure(req),
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({ message: 'OK', is_activated: Boolean(user.is_activated) });
  } catch (err) {
    console.error('Lỗi đăng nhập:', err);
    return res.status(500).json({ error: 'Lỗi máy chủ.' });
  }
});

// Trang kích hoạt key
app.get('/redeem', authMiddleware, async (req, res) => {
  const user = await getUserById(req.user.id);
  if (!user) return res.redirect('/logout');
  if (user.is_activated) return res.redirect('/dashboard');
  res.render('redeem', { username: user.username });
});

// Nhập mã Redeem
app.post('/api/redeem', authLimiter, authMiddleware, async (req, res) => {
  const { key } = req.body;
  if (!key) return res.status(400).json({ error: 'Chưa nhập mã key.' });

  try {
    await activateUserWithKey(key, req.user.id);

    // Cấp lại cookie token với trạng thái is_activated = 1
    const token = jwt.sign(
      { id: req.user.id, username: req.user.username, is_activated: 1 },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: isRequestSecure(req),
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({ message: 'Kích hoạt thành công!' });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Mã kích hoạt không hợp lệ.' });
  }
});

// ==================== CỔNG API CHO BOT DISCORD & ỨNG DỤNG NGOÀI ====================

const generateRandomKeyString = () => {
  return `HASHX-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
};

app.post('/api/admin/generate-key', async (req, res) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const count = parseInt(req.body?.amount || req.body?.count || req.query?.amount || req.query?.count || 1, 10);
  if (count > 1) {
    const maxCount = Math.min(count, 100);
    const keySet = new Set();
    while (keySet.size < maxCount) {
      keySet.add(generateRandomKeyString());
    }
    const keys = Array.from(keySet);
    await createRedeemKeys(keys);
    return res.json({ count: keys.length, keys, key: keys[0] });
  }

  const rawKey = generateRandomKeyString();
  await createRedeemKey(rawKey);

  return res.json({ key: rawKey, keys: [rawKey], count: 1 });
});

// Endpoint tạo hàng loạt key
app.post('/api/admin/generate-multikey', async (req, res) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const count = parseInt(req.body?.amount || req.body?.count || req.query?.amount || req.query?.count || 1, 10);
  if (isNaN(count) || count < 1) {
    return res.status(400).json({ error: 'Số lượng key không hợp lệ (tối thiểu là 1).' });
  }
  if (count > 100) {
    return res.status(400).json({ error: 'Số lượng key tối đa cho mỗi lần tạo là 100.' });
  }

  const keySet = new Set();
  while (keySet.size < count) {
    keySet.add(generateRandomKeyString());
  }
  const keys = Array.from(keySet);
  await createRedeemKeys(keys);

  return res.json({ success: true, count: keys.length, keys });
});

// API kiểm tra tính hợp lệ của key (dành cho website khác như Halios)
app.post('/api/external/verify-key', async (req, res) => {
  try {
    const { key } = req.body;
    if (!key) return res.status(400).json({ valid: false, error: 'Chưa cung cấp mã key.' });
    const result = await checkKeyValidity(key);
    if (!result.valid) {
      return res.status(400).json(result);
    }
    return res.json(result);
  } catch (err) {
    console.error('Lỗi verify-key:', err);
    return res.status(500).json({ valid: false, error: 'Lỗi máy chủ khi kiểm tra key.' });
  }
});

// API kích hoạt (sử dụng) key từ website khác như Halios
app.post('/api/external/redeem-key', async (req, res) => {
  try {
    const { key, app_name } = req.body;
    if (!key) return res.status(400).json({ success: false, error: 'Chưa cung cấp mã key.' });
    await redeemKeyForExternalApp(key, app_name || 'Halios');
    return res.json({ success: true, message: 'Kích hoạt thành công!' });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message || 'Key không hợp lệ hoặc đã qua sử dụng.' });
  }
});

// ==================== DASHBOARD & QUẢN LÝ ====================

app.get('/dashboard', authMiddleware, async (req, res) => {
  const user = await getUserById(req.user.id);
  if (!user) return res.redirect('/logout');
  if (!user.is_activated) return res.redirect('/redeem');

  const links = await getLinksByUserId(user.id);
  const theme = buildThemeConfig(user);
  res.render('dashboard', { user, links, theme });
});

// Cập nhật profile (Bio và Avatar URL)
app.post('/api/profile', authMiddleware, async (req, res) => {
  try {
    const cleanBio = typeof req.body?.bio === 'string' ? req.body.bio.trim().slice(0, 300) : '';
    const rawAvatar = typeof req.body?.avatar_url === 'string' ? req.body.avatar_url.trim() : '';
    const normalizedAvatar = rawAvatar ? normalizeHttpUrl(rawAvatar) : '';
    if (rawAvatar && !normalizedAvatar) {
      return wantsJsonResponse(req)
        ? res.status(400).json({ error: 'Avatar URL không hợp lệ (cần http:// hoặc https://).' })
        : res.status(400).send('Avatar URL không hợp lệ.');
    }

    await updateUserProfile(req.user.id, {
      bio: cleanBio,
      avatar_url: normalizedAvatar || rawAvatar
    });

    return sendActionResult(req, res, {
      success: true,
      profile: {
        bio: cleanBio,
        avatar_url: normalizedAvatar || rawAvatar
      }
    });
  } catch (err) {
    console.error('Lỗi cập nhật hồ sơ:', err);
    if (wantsJsonResponse(req)) {
      return res.status(500).json({ error: 'Không thể lưu thay đổi hồ sơ.' });
    }
    return res.redirect('/dashboard');
  }
});

// Lưu toàn bộ Dashboard (Hồ sơ + Giao diện + Danh sách liên kết) một lần
app.post('/api/dashboard/save', authMiddleware, async (req, res) => {
  try {
    const { profile, appearance, links } = req.body || {};

    let cleanProfile = null;
    if (profile && typeof profile === 'object') {
      const cleanBio = typeof profile.bio === 'string' ? profile.bio.trim().slice(0, 300) : '';
      const rawAvatar = typeof profile.avatar_url === 'string' ? profile.avatar_url.trim() : '';
      const normalizedAvatar = rawAvatar ? normalizeHttpUrl(rawAvatar) : '';
      if (rawAvatar && !normalizedAvatar) {
        return res.status(400).json({ error: 'Avatar URL không hợp lệ (cần http:// hoặc https://).' });
      }
      cleanProfile = {
        bio: cleanBio,
        avatar_url: normalizedAvatar || rawAvatar
      };
    }

    let sanitizedLinks = null;
    if (Array.isArray(links)) {
      sanitizedLinks = [];
      for (let i = 0; i < links.length; i++) {
        const item = links[i] || {};
        const cleanTitle = typeof item.title === 'string' && item.title.trim()
          ? item.title.trim().slice(0, 100)
          : 'Liên kết mới';
        const normalizedUrl = normalizeHttpUrl(item.url);
        if (!normalizedUrl) {
          return res.status(400).json({
            error: `Đường dẫn URL của "${cleanTitle}" không hợp lệ.`
          });
        }
        const cleanType = item.type === 'social' ? 'social' : 'link';
        const cleanSubtitle = cleanType === 'link' && typeof item.subtitle === 'string'
          ? item.subtitle.trim().slice(0, 140)
          : '';
        const cleanIcon = typeof item.icon === 'string' ? item.icon.trim().slice(0, 40) : '';
        const activeFlag = (item.is_active === 0 || item.is_active === false || item.is_active === '0') ? 0 : 1;

        sanitizedLinks.push({
          id: item.id,
          title: cleanTitle,
          url: normalizedUrl,
          subtitle: cleanSubtitle,
          icon: cleanIcon,
          type: cleanType,
          is_active: activeFlag
        });
      }
    }

    if (cleanProfile) {
      await updateUserProfile(req.user.id, cleanProfile);
    }
    if (appearance && typeof appearance === 'object') {
      const cleanAppearance = sanitizeAppearanceInput(appearance);
      await updateUserAppearance(req.user.id, cleanAppearance);
    }
    if (sanitizedLinks !== null) {
      await syncUserLinks(req.user.id, sanitizedLinks);
    }

    const updatedUser = await getUserById(req.user.id);
    const updatedLinks = await getLinksByUserId(req.user.id);
    const updatedTheme = buildThemeConfig(updatedUser);

    return res.json({
      success: true,
      profile: {
        bio: updatedUser.bio || '',
        avatar_url: updatedUser.avatar_url || ''
      },
      theme: updatedTheme,
      links: updatedLinks
    });
  } catch (err) {
    console.error('Lỗi lưu dashboard:', err);
    return res.status(500).json({ error: 'Không thể lưu thay đổi. Vui lòng thử lại.' });
  }
});

// Reset lượt xem trang cá nhân (Profile Views)
app.post('/api/profile/reset-views', authMiddleware, async (req, res) => {
  try {
    await resetUserViews(req.user.id);
    return sendActionResult(req, res, { success: true, views: 0 });
  } catch (err) {
    console.error('Lỗi reset profile views:', err);
    if (wantsJsonResponse(req)) {
      return res.status(500).json({ error: 'Không thể reset lượt xem trang.' });
    }
    return res.redirect('/dashboard');
  }
});

// Cập nhật Giao diện (Background, Gradient khung & Nhạc nền)
app.post('/api/appearance', authMiddleware, async (req, res) => {
  try {
    const cleanData = sanitizeAppearanceInput(req.body);
    await updateUserAppearance(req.user.id, cleanData);
    if (wantsJsonResponse(req)) {
      return res.json({ success: true, theme: buildThemeConfig(cleanData) });
    }
    return res.redirect('/dashboard');
  } catch (err) {
    console.error('Lỗi cập nhật giao diện:', err);
    if (wantsJsonResponse(req)) {
      return res.status(500).json({ error: 'Không thể lưu cài đặt giao diện.' });
    }
    return res.redirect('/dashboard');
  }
});

// Thêm liên kết mới
app.post('/api/links/add', authMiddleware, async (req, res) => {
  const { title, url, subtitle, icon, type } = req.body;
  const normalizedUrl = normalizeHttpUrl(url);
  if (!normalizedUrl) {
    return wantsJsonResponse(req)
      ? res.status(400).json({ error: 'Đường dẫn URL không hợp lệ.' })
      : res.status(400).send('Đường dẫn URL không hợp lệ.');
  }

  await addLink(
    req.user.id,
    title || 'Liên kết mới',
    normalizedUrl,
    subtitle || '',
    icon || '',
    type === 'social' ? 'social' : 'link'
  );
  const links = await getLinksByUserId(req.user.id);
  return sendActionResult(req, res, { success: true, links });
});

// Chỉnh sửa từng liên kết
app.post('/api/links/:id/edit', authMiddleware, async (req, res) => {
  const linkId = parseInt(req.params.id, 10);
  if (isNaN(linkId)) {
    return wantsJsonResponse(req)
      ? res.status(400).json({ error: 'ID liên kết không hợp lệ.' })
      : res.redirect('/dashboard');
  }

  const existing = await getLinkById(linkId);
  if (!existing || Number(existing.user_id) !== Number(req.user.id)) {
    return wantsJsonResponse(req)
      ? res.status(404).json({ error: 'Không tìm thấy liên kết.' })
      : res.redirect('/dashboard');
  }

  const { title, url, subtitle, icon, type, is_active } = req.body;
  const normalizedUrl = normalizeHttpUrl(url);
  if (!normalizedUrl) {
    return wantsJsonResponse(req)
      ? res.status(400).json({ error: 'Đường dẫn URL không hợp lệ.' })
      : res.status(400).send('Đường dẫn URL không hợp lệ.');
  }

  const cleanTitle = typeof title === 'string' && title.trim() ? title.trim().slice(0, 100) : existing.title;
  const cleanSubtitle = typeof subtitle === 'string' ? subtitle.trim().slice(0, 140) : '';
  const cleanIcon = typeof icon === 'string' ? icon.trim().slice(0, 40) : existing.icon;
  const cleanType = type === 'social' ? 'social' : 'link';
  const activeFlag = is_active === undefined
    ? (existing.is_active === 0 ? 0 : 1)
    : (is_active === true || is_active === 1 || is_active === '1' || is_active === 'on' ? 1 : 0);

  await updateLink(linkId, req.user.id, {
    title: cleanTitle,
    url: normalizedUrl,
    subtitle: cleanType === 'link' ? cleanSubtitle : '',
    icon: cleanIcon,
    type: cleanType,
    is_active: activeFlag
  });

  const updated = await getLinkById(linkId);
  return sendActionResult(req, res, { success: true, link: updated });
});

// Bật / Tắt hiển thị liên kết
app.post('/api/links/:id/toggle', authMiddleware, async (req, res) => {
  const linkId = parseInt(req.params.id, 10);
  if (!isNaN(linkId)) {
    await toggleLinkActive(linkId, req.user.id);
  }
  const updated = !isNaN(linkId) ? await getLinkById(linkId) : null;
  return sendActionResult(req, res, { success: true, is_active: updated ? updated.is_active : null });
});

// Thay đổi thứ tự liên kết (up / down)
app.post('/api/links/:id/move', authMiddleware, async (req, res) => {
  const linkId = parseInt(req.params.id, 10);
  const direction = req.body?.direction;
  if (!isNaN(linkId) && (direction === 'up' || direction === 'down')) {
    await moveLinkOrder(linkId, req.user.id, direction);
  }
  return sendActionResult(req, res, { success: true });
});

// Reset lượt click/view của từng liên kết
app.post('/api/links/:id/reset-clicks', authMiddleware, async (req, res) => {
  const linkId = parseInt(req.params.id, 10);
  if (!isNaN(linkId)) {
    await resetLinkClicks(linkId, req.user.id);
  }
  return sendActionResult(req, res, { success: true, clicks: 0 });
});

// Reset lượt click/view của toàn bộ liên kết
app.post('/api/links/reset-all-clicks', authMiddleware, async (req, res) => {
  await resetAllLinkClicks(req.user.id);
  return sendActionResult(req, res, { success: true });
});

// Xóa liên kết
app.post('/api/links/:id/delete', authMiddleware, async (req, res) => {
  const linkId = parseInt(req.params.id, 10);
  if (!isNaN(linkId)) {
    await deleteLink(linkId, req.user.id);
  }
  return sendActionResult(req, res, { success: true });
});

// ==================== TRANG BIO CÔNG KHAI & ĐẾM CLICKS ====================

// Click đếm lượt truy cập
app.get('/click/:linkId', async (req, res) => {
  const linkId = parseInt(req.params.linkId, 10);
  if (!isNaN(linkId)) {
    const link = await getLinkById(linkId);
    if (link) {
      const safeUrl = normalizeHttpUrl(link.url);
      if (safeUrl) {
        await incrementLinkClicks(link.id);
        return res.redirect(safeUrl);
      }
    }
  }
  res.redirect('/');
});

// Trang cá nhân công khai (vd: localhost:3000/username)
app.get('/:username', async (req, res) => {
  const cleanUsername = (req.params.username || '').toLowerCase().trim();
  if (RESERVED_USERNAMES.includes(cleanUsername)) {
    return res.redirect('/login');
  }

  const user = await getUserByUsername(cleanUsername);
  if (!user || !user.is_activated) {
    return res.status(404).send(`
      <!DOCTYPE html>
      <html lang="vi">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Không tìm thấy trang cá nhân</title>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body class="bg-[#c2b6a6] min-h-screen flex items-center justify-center p-4">
        <div class="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full text-center">
          <div class="text-4xl mb-3">🔍</div>
          <h1 class="text-xl font-bold font-mono text-gray-900 mb-2">Không tìm thấy Bio</h1>
          <p class="text-xs text-gray-500 mb-6">Trang cá nhân @${cleanUsername} chưa tồn tại hoặc chưa được kích hoạt.</p>
          <a href="/register" class="block w-full bg-black text-white font-semibold py-2.5 rounded-xl hover:bg-gray-800 transition text-sm">
            Tạo Bio ngay
          </a>
        </div>
      </body>
      </html>
    `);
  }

  await incrementUserViews(user.id);
  const userWithUpdatedViews = { ...user, views: Number(user.views || 0) + 1 };
  const links = await getActiveLinksByUserId(user.id);
  const theme = buildThemeConfig(userWithUpdatedViews);
  res.render('public_profile', { user: userWithUpdatedViews, links, theme });
});

// Khởi động server (khi chạy độc lập / local)
const PORT = process.env.PORT || 3000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`🚀 Web đang chạy tại http://localhost:${PORT}`));
}

export default app;