import { getAvatarFrameById, sanitizeAvatarFrameId } from './avatarFrames.js';
import { sanitizeCursorEffect } from './cursorEffects.js';

export const DEFAULT_APPEARANCE = {
  bg_type: 'color',
  bg_color: '#c2b6a6',
  bg_gradient_end: '#8c7d6b',
  bg_gradient_angle: 135,
  bg_image_url: '',
  bg_blur: 0,
  bg_overlay: 20,
  card_type: 'color',
  card_color: '#faecd9',
  card_gradient_end: '#e7cfa9',
  card_gradient_angle: 180,
  card_opacity: 100,
  card_blur: 12,
  card_width: 448,
  card_padding: 24,
  card_gap: 12,
  card_radius: 38,
  text_color: '#1c1917',
  music_url: '',
  music_title: '',
  music_volume: 50,
  music_splash: 1,
  avatar_decoration: 'none',
  card_tilt_enabled: 1,
  card_tilt_angle: 14,
  cursor_effect: 'none'
};

export const THEME_PRESETS = [
  {
    id: 'cream-classic',
    name: 'Cream Classic',
    bg_type: 'color',
    bg_color: '#c2b6a6',
    bg_gradient_end: '#8c7d6b',
    bg_gradient_angle: 135,
    card_type: 'color',
    card_color: '#faecd9',
    card_gradient_end: '#e7cfa9',
    card_gradient_angle: 180,
    card_opacity: 100,
    card_blur: 12,
    text_color: '#1c1917'
  },
  {
    id: 'midnight-smoke',
    name: 'Midnight Smoke',
    bg_type: 'gradient',
    bg_color: '#09090b',
    bg_gradient_end: '#18181b',
    bg_gradient_angle: 160,
    card_type: 'gradient',
    card_color: '#18181b',
    card_gradient_end: '#09090b',
    card_gradient_angle: 180,
    card_opacity: 82,
    card_blur: 16,
    text_color: '#f4f4f5'
  },
  {
    id: 'nitro-blurple',
    name: 'Nitro Blurple',
    bg_type: 'gradient',
    bg_color: '#1e1b4b',
    bg_gradient_end: '#31102f',
    bg_gradient_angle: 135,
    card_type: 'gradient',
    card_color: '#5865f2',
    card_gradient_end: '#eb459e',
    card_gradient_angle: 180,
    card_opacity: 85,
    card_blur: 16,
    text_color: '#ffffff'
  },
  {
    id: 'cyber-violet',
    name: 'Cyber Violet',
    bg_type: 'gradient',
    bg_color: '#090d16',
    bg_gradient_end: '#1e1b4b',
    bg_gradient_angle: 145,
    card_type: 'gradient',
    card_color: '#1e293b',
    card_gradient_end: '#312e81',
    card_gradient_angle: 180,
    card_opacity: 85,
    card_blur: 16,
    text_color: '#f8fafc'
  },
  {
    id: 'sakura-bloom',
    name: 'Sakura Gradient',
    bg_type: 'gradient',
    bg_color: '#fbcfe8',
    bg_gradient_end: '#ddd6fe',
    bg_gradient_angle: 135,
    card_type: 'gradient',
    card_color: '#fff1f2',
    card_gradient_end: '#fbcfe8',
    card_gradient_angle: 180,
    card_opacity: 90,
    card_blur: 12,
    text_color: '#3b0764'
  },
  {
    id: 'emerald-forest',
    name: 'Emerald Abyss',
    bg_type: 'gradient',
    bg_color: '#022c22',
    bg_gradient_end: '#0f172a',
    bg_gradient_angle: 135,
    card_type: 'gradient',
    card_color: '#064e3b',
    card_gradient_end: '#0f172a',
    card_gradient_angle: 180,
    card_opacity: 88,
    card_blur: 14,
    text_color: '#ecfdf5'
  },
  {
    id: 'crimson-dark',
    name: 'Crimson Night',
    bg_type: 'gradient',
    bg_color: '#180508',
    bg_gradient_end: '#09090b',
    bg_gradient_angle: 150,
    card_type: 'gradient',
    card_color: '#450a0a',
    card_gradient_end: '#111827',
    card_gradient_angle: 180,
    card_opacity: 86,
    card_blur: 16,
    text_color: '#fef2f2'
  }
];

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

export function sanitizeHex(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return HEX_REGEX.test(trimmed) ? trimmed.toLowerCase() : fallback;
}

export function clampInt(value, min, max, fallback) {
  const num = parseInt(value, 10);
  if (Number.isNaN(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

export function sanitizeHttpUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/["'<>\\\r\n]/.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.toString().replace(/\(/g, '%28').replace(/\)/g, '%29');
  } catch {
    return '';
  }
}

export function sanitizeAppearanceInput(body = {}) {
  const bgType = ['color', 'gradient', 'image'].includes(body.bg_type) ? body.bg_type : DEFAULT_APPEARANCE.bg_type;
  const cardType = ['color', 'gradient'].includes(body.card_type) ? body.card_type : DEFAULT_APPEARANCE.card_type;

  return {
    bg_type: bgType,
    bg_color: sanitizeHex(body.bg_color, DEFAULT_APPEARANCE.bg_color),
    bg_gradient_end: sanitizeHex(body.bg_gradient_end, DEFAULT_APPEARANCE.bg_gradient_end),
    bg_gradient_angle: clampInt(body.bg_gradient_angle, 0, 360, DEFAULT_APPEARANCE.bg_gradient_angle),
    bg_image_url: sanitizeHttpUrl(body.bg_image_url),
    bg_blur: clampInt(body.bg_blur, 0, 24, DEFAULT_APPEARANCE.bg_blur),
    bg_overlay: clampInt(body.bg_overlay, 0, 85, DEFAULT_APPEARANCE.bg_overlay),
    card_type: cardType,
    card_color: sanitizeHex(body.card_color, DEFAULT_APPEARANCE.card_color),
    card_gradient_end: sanitizeHex(body.card_gradient_end, DEFAULT_APPEARANCE.card_gradient_end),
    card_gradient_angle: clampInt(body.card_gradient_angle, 0, 360, DEFAULT_APPEARANCE.card_gradient_angle),
    card_opacity: clampInt(body.card_opacity, 15, 100, DEFAULT_APPEARANCE.card_opacity),
    card_blur: clampInt(body.card_blur, 0, 24, DEFAULT_APPEARANCE.card_blur),
    card_width: clampInt(body.card_width, 320, 720, DEFAULT_APPEARANCE.card_width),
    card_padding: clampInt(body.card_padding, 12, 56, DEFAULT_APPEARANCE.card_padding),
    card_gap: clampInt(body.card_gap, 4, 32, DEFAULT_APPEARANCE.card_gap),
    card_radius: clampInt(body.card_radius, 8, 52, DEFAULT_APPEARANCE.card_radius),
    text_color: sanitizeHex(body.text_color, DEFAULT_APPEARANCE.text_color),
    music_url: sanitizeHttpUrl(body.music_url),
    music_title: typeof body.music_title === 'string' ? body.music_title.trim().slice(0, 60) : '',
    music_volume: clampInt(body.music_volume, 0, 100, DEFAULT_APPEARANCE.music_volume),
    music_splash: body.music_splash === '1' || body.music_splash === 1 || body.music_splash === true || body.music_splash === 'on' ? 1 : 0,
    avatar_decoration: sanitizeAvatarFrameId(body.avatar_decoration),
    card_tilt_enabled: body.card_tilt_enabled === '1' || body.card_tilt_enabled === 1 || body.card_tilt_enabled === true || body.card_tilt_enabled === 'on' ? 1 : 0,
    card_tilt_angle: clampInt(body.card_tilt_angle, 1, 25, DEFAULT_APPEARANCE.card_tilt_angle),
    cursor_effect: sanitizeCursorEffect(body.cursor_effect)
  };
}

export function hexToRgba(hex, opacityPercent = 100) {
  const safeHex = sanitizeHex(hex, '#000000');
  const r = parseInt(safeHex.slice(1, 3), 16);
  const g = parseInt(safeHex.slice(3, 5), 16);
  const b = parseInt(safeHex.slice(5, 7), 16);
  const alpha = Math.max(0, Math.min(1, opacityPercent / 100));
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
}

export function isLightHex(hex) {
  const safeHex = sanitizeHex(hex, '#1c1917');
  const r = parseInt(safeHex.slice(1, 3), 16);
  const g = parseInt(safeHex.slice(3, 5), 16);
  const b = parseInt(safeHex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55;
}

export function extractYouTubeId(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (parsed.pathname === '/watch') {
        const id = parsed.searchParams.get('v');
        return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && /^[a-zA-Z0-9_-]{11}$/.test(parts[1])) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function buildThemeConfig(user = {}) {
  const raw = {
    bg_type: ['color', 'gradient', 'image'].includes(user.bg_type) ? user.bg_type : DEFAULT_APPEARANCE.bg_type,
    bg_color: sanitizeHex(user.bg_color, DEFAULT_APPEARANCE.bg_color),
    bg_gradient_end: sanitizeHex(user.bg_gradient_end, DEFAULT_APPEARANCE.bg_gradient_end),
    bg_gradient_angle: clampInt(user.bg_gradient_angle, 0, 360, DEFAULT_APPEARANCE.bg_gradient_angle),
    bg_image_url: sanitizeHttpUrl(user.bg_image_url || ''),
    bg_blur: clampInt(user.bg_blur, 0, 24, DEFAULT_APPEARANCE.bg_blur),
    bg_overlay: clampInt(user.bg_overlay, 0, 85, DEFAULT_APPEARANCE.bg_overlay),
    card_type: ['color', 'gradient'].includes(user.card_type) ? user.card_type : DEFAULT_APPEARANCE.card_type,
    card_color: sanitizeHex(user.card_color, DEFAULT_APPEARANCE.card_color),
    card_gradient_end: sanitizeHex(user.card_gradient_end, DEFAULT_APPEARANCE.card_gradient_end),
    card_gradient_angle: clampInt(user.card_gradient_angle, 0, 360, DEFAULT_APPEARANCE.card_gradient_angle),
    card_opacity: clampInt(user.card_opacity, 15, 100, DEFAULT_APPEARANCE.card_opacity),
    card_blur: clampInt(user.card_blur, 0, 24, DEFAULT_APPEARANCE.card_blur),
    card_width: clampInt(user.card_width, 320, 720, DEFAULT_APPEARANCE.card_width),
    card_padding: clampInt(user.card_padding, 12, 56, DEFAULT_APPEARANCE.card_padding),
    card_gap: clampInt(user.card_gap, 4, 32, DEFAULT_APPEARANCE.card_gap),
    card_radius: clampInt(user.card_radius, 8, 52, DEFAULT_APPEARANCE.card_radius),
    text_color: sanitizeHex(user.text_color, DEFAULT_APPEARANCE.text_color),
    music_url: sanitizeHttpUrl(user.music_url || ''),
    music_title: typeof user.music_title === 'string' ? user.music_title.trim() : '',
    music_volume: clampInt(user.music_volume, 0, 100, DEFAULT_APPEARANCE.music_volume),
    music_splash: user.music_splash === 0 || user.music_splash === false ? 0 : 1,
    avatar_decoration: sanitizeAvatarFrameId(user.avatar_decoration),
    card_tilt_enabled: user.card_tilt_enabled === 0 || user.card_tilt_enabled === '0' || user.card_tilt_enabled === false ? 0 : 1,
    card_tilt_angle: clampInt(user.card_tilt_angle, 1, 25, DEFAULT_APPEARANCE.card_tilt_angle),
    cursor_effect: sanitizeCursorEffect(user.cursor_effect)
  };

  let pageBgCss = `background-color: ${raw.bg_color};`;
  if (raw.bg_type === 'gradient') {
    pageBgCss = `background: linear-gradient(${raw.bg_gradient_angle}deg, ${raw.bg_color}, ${raw.bg_gradient_end});`;
  } else if (raw.bg_type === 'image' && raw.bg_image_url) {
    pageBgCss = `background-color: ${raw.bg_color};`;
  }

  const primaryRgba = hexToRgba(raw.card_color, raw.card_opacity);
  const accentRgba = hexToRgba(raw.card_gradient_end, raw.card_opacity);
  const cardBgCss = raw.card_type === 'gradient'
    ? `linear-gradient(${raw.card_gradient_angle}deg, ${primaryRgba}, ${accentRgba})`
    : primaryRgba;

  const lightText = isLightHex(raw.text_color);
  const cardStyleCss = [
    `background: ${cardBgCss}`,
    `color: ${raw.text_color}`,
    `backdrop-filter: blur(${raw.card_blur}px)`,
    `-webkit-backdrop-filter: blur(${raw.card_blur}px)`,
    `border-color: ${lightText ? 'rgba(255, 255, 255, 0.16)' : 'rgba(28, 25, 23, 0.14)'}`,
    `max-width: ${raw.card_width}px`,
    `padding: ${raw.card_padding}px`,
    `border-radius: ${raw.card_radius}px`
  ].join('; ');

  const youtubeId = extractYouTubeId(raw.music_url);

  return {
    ...raw,
    pageBgCss,
    cardBgCss,
    cardStyleCss,
    lightText,
    mutedTextColor: lightText ? 'rgba(255, 255, 255, 0.72)' : 'rgba(28, 25, 23, 0.68)',
    itemBg: lightText ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
    itemHoverBg: lightText ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.11)',
    itemBorder: lightText ? 'rgba(255, 255, 255, 0.14)' : 'rgba(28, 25, 23, 0.12)',
    socialBg: lightText ? 'rgba(255, 255, 255, 0.14)' : '#1c1917',
    socialColor: lightText ? raw.text_color : '#ffffff',
    pillBg: lightText ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.78)',
    youtubeId,
    musicType: raw.music_url ? (youtubeId ? 'youtube' : 'audio') : 'none',
    avatarDecoration: getAvatarFrameById(raw.avatar_decoration)
  };
}
