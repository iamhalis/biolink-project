export const AVATAR_FRAMES = [
  {
    id: 'none',
    name: 'Không dùng khung',
    category: 'Mặc định',
    description: 'Hiển thị ảnh đại diện tròn tiêu chuẩn.',
    accent: '#78716c'
  },
  {
    id: 'anime-sweat',
    name: 'Bối Rối (?)',
    category: 'Anime',
    description: 'Vòng nét vẽ xanh, giọt mồ hôi & bong bóng dấu hỏi.',
    accent: '#38bdf8'
  },
  {
    id: 'anime-angry',
    name: 'Nổi Quạu (!)',
    category: 'Anime',
    description: 'Vòng nét đỏ, biểu tượng gân giận & bong bóng chấm than.',
    accent: '#ef4444'
  },
  {
    id: 'angel',
    name: 'Thiên Thần',
    category: 'Fantasy',
    description: 'Vòng hào quang vàng lấp lánh và đôi cánh thiên thần.',
    accent: '#facc15'
  },
  {
    id: 'aurora-fox-dark',
    name: 'Cáo Cực Quang (Tối)',
    category: 'Creature',
    description: 'Tai cáo bạc, viền lông xám tro và đuôi cáo mềm mại.',
    accent: '#94a3b8'
  },
  {
    id: 'the-entity',
    name: 'The Entity',
    category: 'Dark',
    description: 'Hào quang bóng tối cùng móng vuốt cam rực bám quanh viền.',
    accent: '#f97316'
  }
];

export const VALID_AVATAR_FRAME_IDS = new Set(AVATAR_FRAMES.map(f => f.id));

export function sanitizeAvatarFrameId(value) {
  if (typeof value !== 'string') return 'none';
  const clean = value.trim().toLowerCase();
  return VALID_AVATAR_FRAME_IDS.has(clean) ? clean : 'none';
}

export function getAvatarFrameById(frameId) {
  const safeId = sanitizeAvatarFrameId(frameId);
  return AVATAR_FRAMES.find(f => f.id === safeId) || AVATAR_FRAMES[0];
}

export function getAvatarFrameStyles() {
  return `
    @keyframes af-float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2.8px); }
    }
    @keyframes af-sweat-bob {
      0%, 100% { transform: translateY(0px) scale(1); }
      50% { transform: translateY(2.5px) scale(0.98); }
    }
    @keyframes af-bubble-pop {
      0%, 100% { transform: scale(1) rotate(0deg); }
      50% { transform: scale(1.06) rotate(-3deg); }
    }
    @keyframes af-angry-pulse {
      0%, 100% { transform: scale(1) rotate(12deg); }
      50% { transform: scale(1.1) rotate(15deg); }
    }
    @keyframes af-wing-left {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(-5deg); }
    }
    @keyframes af-wing-right {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(5deg); }
    }
    @keyframes af-tail-sway {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(2.5deg); }
    }
    @keyframes af-entity-pulse {
      0%, 100% { filter: drop-shadow(0 0 3px rgba(249, 115, 22, 0.55)); }
      50% { filter: drop-shadow(0 0 7px rgba(249, 115, 22, 0.9)); }
    }
    @keyframes af-ring-spin-slow {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    .af-anim-float { animation: af-float 2.8s ease-in-out infinite; transform-origin: center; }
    .af-anim-sweat { animation: af-sweat-bob 2.2s ease-in-out infinite; transform-origin: 154px 66px; }
    .af-anim-bubble { animation: af-bubble-pop 2.4s ease-in-out infinite; transform-origin: 43px 148px; }
    .af-anim-angry { animation: af-angry-pulse 1.4s ease-in-out infinite; transform-origin: 152px 48px; }
    .af-anim-wing-l { animation: af-wing-left 2.6s ease-in-out infinite; transform-origin: 54px 58px; }
    .af-anim-wing-r { animation: af-wing-right 2.6s ease-in-out infinite; transform-origin: 146px 58px; }
    .af-anim-tail { animation: af-tail-sway 3.2s ease-in-out infinite; transform-origin: 100px 158px; }
    .af-anim-entity { animation: af-entity-pulse 2.4s ease-in-out infinite; }
    .af-anim-ring-slow { animation: af-ring-spin-slow 24s linear infinite; transform-origin: 100px 100px; }
  `;
}

let svgCounter = 0;

export function getAvatarFrameSvg(frameId, uniqueKey = '') {
  const safeId = sanitizeAvatarFrameId(frameId);
  if (safeId === 'none') return '';

  const uid = uniqueKey
    ? String(uniqueKey).replace(/[^a-zA-Z0-9_-]/g, '')
    : `af${++svgCounter}`;

  switch (safeId) {
    case 'anime-sweat':
      return `<svg viewBox="0 0 200 200" class="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}-drop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7dd3fc"/>
            <stop offset="55%" stop-color="#0ea5e9"/>
            <stop offset="100%" stop-color="#0369a1"/>
          </linearGradient>
          <filter id="${uid}-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.35"/>
          </filter>
        </defs>

        <!-- Vòng nét vẽ xanh năng động quanh viền avatar (r ~ 72) -->
        <g class="af-anim-ring-slow" fill="none" stroke-linecap="round">
          <path d="M 32 74 Q 44 42 78 30" stroke="#38bdf8" stroke-width="2.6" opacity="0.9"/>
          <path d="M 36 80 Q 48 48 82 34" stroke="#0284c7" stroke-width="1.4" opacity="0.7"/>
          <path d="M 92 27 Q 128 24 156 46" stroke="#38bdf8" stroke-width="2.4" opacity="0.85"/>
          <path d="M 168 68 Q 178 104 164 136" stroke="#38bdf8" stroke-width="2.6" opacity="0.9"/>
          <path d="M 163 76 Q 172 106 160 132" stroke="#0284c7" stroke-width="1.3" opacity="0.7"/>
          <path d="M 150 152 Q 116 177 74 170" stroke="#38bdf8" stroke-width="2.6" opacity="0.9"/>
          <path d="M 52 156 Q 28 130 27 94" stroke="#38bdf8" stroke-width="2.4" opacity="0.85"/>
        </g>

        <!-- Hai giọt mồ hôi xanh góc trên bên phải -->
        <g class="af-anim-sweat" filter="url(#${uid}-shadow)">
          <!-- Giọt nhỏ -->
          <path d="M 142 42 C 142 42 135 58 135 64 C 135 68.5 138.2 71.5 142 71.5 C 145.8 71.5 149 68.5 149 64 C 149 58 142 42 142 42 Z"
                fill="url(#${uid}-drop)" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M 139.2 60 C 138.4 63 139.2 66.5 141 67.5" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.9"/>

          <!-- Giọt lớn -->
          <path d="M 160 54 C 160 54 151 74 151 82.5 C 151 88.2 155 92 160 92 C 165 92 169 88.2 169 82.5 C 169 74 160 54 160 54 Z"
                fill="url(#${uid}-drop)" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M 156.2 76.5 C 155.2 80.5 156.2 85.2 158.6 86.6" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.92"/>
        </g>

        <!-- Bong bóng thoại dấu hỏi (?) góc dưới bên trái -->
        <g class="af-anim-bubble" filter="url(#${uid}-shadow)">
          <path d="M 43 128 C 31.5 128 23 136 23 147 C 23 158 31.5 166 43 166 C 54.5 166 63 158 63 147 C 63 143.2 62 139.8 60.2 137 L 66 130.5 L 56.2 132.4 C 52.6 129.6 48 128 43 128 Z"
                fill="#ffffff" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
          <text x="43" y="156" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="25" fill="#0f172a">?</text>
        </g>
      </svg>`;

    case 'anime-angry':
      return `<svg viewBox="0 0 200 200" class="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <filter id="${uid}-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.38"/>
          </filter>
        </defs>

        <!-- Vòng nét vẽ đỏ kép sắc nét quanh viền avatar -->
        <g fill="none" stroke-linecap="round">
          <path d="M 27 88 C 28 52 58 26 96 26 C 110 26 122 29 132 34" stroke="#ef4444" stroke-width="2.8" opacity="0.95"/>
          <path d="M 33 96 C 32 58 60 32 98 32" stroke="#b91c1c" stroke-width="1.6" opacity="0.85"/>
          <path d="M 171 76 C 176 102 170 132 152 152" stroke="#ef4444" stroke-width="2.8" opacity="0.95"/>
          <path d="M 166 84 C 170 106 165 130 148 148" stroke="#b91c1c" stroke-width="1.6" opacity="0.85"/>
          <path d="M 134 166 C 108 178 76 176 54 160" stroke="#ef4444" stroke-width="2.8" opacity="0.95"/>
          <path d="M 126 161 C 102 172 78 170 60 156" stroke="#b91c1c" stroke-width="1.5" opacity="0.8"/>
          <path d="M 34 134 C 24 114 23 94 27 76" stroke="#ef4444" stroke-width="2.2" opacity="0.85"/>
        </g>

        <!-- Biểu tượng gân giận anime góc trên bên phải -->
        <g class="af-anim-angry" filter="url(#${uid}-shadow)" stroke-linecap="round" stroke-linejoin="round">
          <g fill="none" stroke="#0f172a" stroke-width="6.5">
            <path d="M 140 36 Q 147 43 138 48"/>
            <path d="M 152 34 Q 149 43 160 44"/>
            <path d="M 164 46 Q 155 49 162 59"/>
            <path d="M 141 59 Q 148 52 152 62"/>
          </g>
          <g fill="none" stroke="#ef4444" stroke-width="3.2">
            <path d="M 140 36 Q 147 43 138 48"/>
            <path d="M 152 34 Q 149 43 160 44"/>
            <path d="M 164 46 Q 155 49 162 59"/>
            <path d="M 141 59 Q 148 52 152 62"/>
          </g>
        </g>

        <!-- Bong bóng thoại chấm than (!) góc dưới bên trái -->
        <g class="af-anim-bubble" filter="url(#${uid}-shadow)">
          <path d="M 43 128 C 31.5 128 23 136 23 147 C 23 158 31.5 166 43 166 C 54.5 166 63 158 63 147 C 63 143.2 62 139.8 60.2 137 L 66 130.5 L 56.2 132.4 C 52.6 129.6 48 128 43 128 Z"
                fill="#ffffff" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
          <text x="43" y="156" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="25" fill="#0f172a">!</text>
        </g>
      </svg>`;

    case 'angel':
      return `<svg viewBox="0 0 200 200" class="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}-halo" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#eab308"/>
            <stop offset="35%" stop-color="#fef08a"/>
            <stop offset="65%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#ca8a04"/>
          </linearGradient>
          <linearGradient id="${uid}-wing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="72%" stop-color="#fdf2f8"/>
            <stop offset="100%" stop-color="#e2e8f0"/>
          </linearGradient>
          <filter id="${uid}-halo-glow" x="-30%" y="-40%" width="160%" height="180%">
            <feDropShadow dx="0" dy="0" stdDeviation="3.5" flood-color="#facc15" flood-opacity="0.75"/>
          </filter>
          <filter id="${uid}-wing-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="1.8" flood-color="#000000" flood-opacity="0.28"/>
          </filter>
        </defs>

        <!-- Cánh thiên thần bên trái -->
        <g class="af-anim-wing-l" filter="url(#${uid}-wing-shadow)">
          <path d="M 55 56 C 53 40 46 31 39 32 C 34 33 34 42 36 47 C 28 42 20 45 20 51 C 20 56 26 59 31 60 C 23 62 20 68 23 73 C 26 78 33 77 38 74 C 35 80 39 87 45 86 C 52 85 57 72 55 56 Z"
                fill="url(#${uid}-wing)" stroke="#1c1917" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M 46 54 C 42 52 37 52 34 54 M 46 63 C 41 62 36 63 32 66" fill="none" stroke="#f9a8d4" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
        </g>

        <!-- Cánh thiên thần bên phải -->
        <g class="af-anim-wing-r" filter="url(#${uid}-wing-shadow)">
          <path d="M 145 56 C 147 40 154 31 161 32 C 166 33 166 42 164 47 C 172 42 180 45 180 51 C 180 56 174 59 169 60 C 177 62 180 68 177 73 C 174 78 167 77 162 74 C 165 80 161 87 155 86 C 148 85 143 72 145 56 Z"
                fill="url(#${uid}-wing)" stroke="#1c1917" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M 154 54 C 158 52 163 52 166 54 M 154 63 C 159 62 164 63 168 66" fill="none" stroke="#f9a8d4" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
        </g>

        <!-- Vòng hào quang vàng trên đầu -->
        <g class="af-anim-float" filter="url(#${uid}-halo-glow)">
          <path fill-rule="evenodd" clip-rule="evenodd"
                d="M 100 13 C 122 13 138 17 138 22.5 C 138 28 122 32 100 32 C 78 32 62 28 62 22.5 C 62 17 78 13 100 13 Z M 100 17.5 C 83 17.5 70 19.6 70 22.5 C 70 25.4 83 27.5 100 27.5 C 117 27.5 130 25.4 130 22.5 C 130 19.6 117 17.5 100 17.5 Z"
                fill="url(#${uid}-halo)" stroke="#1c1917" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M 78 17.2 Q 100 15.2 122 17.2" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
        </g>
      </svg>`;

    case 'aurora-fox-dark':
      return `<svg viewBox="0 0 200 200" class="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}-fur" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f8fafc"/>
            <stop offset="45%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
          <linearGradient id="${uid}-fur-rim" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="50%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#334155"/>
          </linearGradient>
          <linearGradient id="${uid}-ear-inner" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#09090b"/>
            <stop offset="100%" stop-color="#3f3f46"/>
          </linearGradient>
          <linearGradient id="${uid}-tail" x1="10%" y1="20%" x2="90%" y2="85%">
            <stop offset="0%" stop-color="#e2e8f0"/>
            <stop offset="40%" stop-color="#64748b"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
          <filter id="${uid}-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.45"/>
          </filter>
        </defs>

        <!-- Tai cáo bên trái -->
        <g filter="url(#${uid}-shadow)">
          <path d="M 32 66 C 27 42 27 18 29 13 C 33 13 55 24 68 38 C 54 44 41 54 32 66 Z"
                fill="url(#${uid}-fur)" stroke="#1e293b" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M 35 55 C 33 41 33 24 35 20 C 40 22 52 29 60 38 C 50 42 42 48 35 55 Z"
                fill="url(#${uid}-ear-inner)"/>
          <path d="M 30 46 L 25 49 L 32 54 L 27 59 L 34 62" fill="url(#${uid}-fur)" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round"/>
        </g>

        <!-- Tai cáo bên phải -->
        <g filter="url(#${uid}-shadow)">
          <path d="M 168 66 C 173 42 173 18 171 13 C 167 13 145 24 132 38 C 146 44 159 54 168 66 Z"
                fill="url(#${uid}-fur)" stroke="#1e293b" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M 165 55 C 167 41 167 24 165 20 C 160 22 148 29 140 38 C 150 42 158 48 165 55 Z"
                fill="url(#${uid}-ear-inner)"/>
          <path d="M 170 46 L 175 49 L 168 54 L 173 59 L 166 62" fill="url(#${uid}-fur)" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round"/>
        </g>

        <!-- Viền lông bạc/tối ôm quanh avatar (r = 69.5..75) + bờm má 2 bên -->
        <g filter="url(#${uid}-shadow)">
          <path fill-rule="evenodd" clip-rule="evenodd"
                d="M 100 24.5 C 141.7 24.5 175.5 58.3 175.5 100 C 175.5 141.7 141.7 175.5 100 175.5 C 58.3 175.5 24.5 141.7 24.5 100 C 24.5 58.3 58.3 24.5 100 24.5 Z M 100 30.8 C 61.8 30.8 30.8 61.8 30.8 100 C 30.8 138.2 61.8 169.2 100 169.2 C 138.2 169.2 169.2 138.2 169.2 100 C 169.2 61.8 138.2 30.8 100 30.8 Z"
                fill="url(#${uid}-fur-rim)" stroke="#1e293b" stroke-width="1.4"/>

          <!-- Chỏm lông trên đỉnh đầu -->
          <path d="M 88 28 C 91 20 96 17 101 23 C 103 17 108 18 109 24 C 112 21 114 24 112 28 Z"
                fill="#f1f5f9" stroke="#334155" stroke-width="1.3" stroke-linejoin="round"/>

          <!-- Bờm lông má trái -->
          <path d="M 27 88 L 15 96 L 23 102 L 18 111 L 28 118 L 27 104 Z"
                fill="url(#${uid}-fur)" stroke="#1e293b" stroke-width="1.4" stroke-linejoin="round"/>
          <!-- Bờm lông má phải -->
          <path d="M 173 88 L 185 96 L 177 102 L 182 111 L 172 118 L 173 104 Z"
                fill="url(#${uid}-fur)" stroke="#1e293b" stroke-width="1.4" stroke-linejoin="round"/>
        </g>

        <!-- Đuôi cáo bồng bềnh quấn dưới đáy -->
        <g class="af-anim-tail" filter="url(#${uid}-shadow)">
          <path d="M 48 150 C 30 156 26 176 46 184 C 72 194 118 186 164 184 C 156 166 135 151 110 151 C 92 151 74 166 58 164 C 52 163 49 156 48 150 Z"
                fill="url(#${uid}-tail)" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M 48 166 C 64 173 88 160 112 158 C 130 157 146 166 154 176"
                fill="none" stroke="#f8fafc" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>
        </g>
      </svg>`;

    case 'the-entity':
      return `<svg viewBox="0 0 200 200" class="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id="${uid}-aura" cx="50%" cy="50%" r="50%">
            <stop offset="68%" stop-color="#000000" stop-opacity="0"/>
            <stop offset="76%" stop-color="#09090b" stop-opacity="0.72"/>
            <stop offset="90%" stop-color="#09090b" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${uid}-claw-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fdba74"/>
            <stop offset="45%" stop-color="#f97316"/>
            <stop offset="100%" stop-color="#7c2d12"/>
          </linearGradient>
        </defs>

        <!-- Vòng bóng tối u ám quanh mép avatar -->
        <circle cx="100" cy="100" r="88" fill="url(#${uid}-aura)"/>

        <!-- 6 Móng vuốt sắc nhọn viền cam rực bám quanh avatar -->
        <g class="af-anim-entity" stroke-linejoin="round">
          <!-- Vuốt 1: Trên trái (11h) -->
          <path d="M 48 48 C 47 32 54 18 65 18 C 79 18 93 26 105 38 C 91 31 76 26 65 28 C 58 29 53 38 48 48 Z"
                fill="#111827" stroke="url(#${uid}-claw-glow)" stroke-width="2.2"/>

          <!-- Vuốt 2: Trên phải (1-2h) -->
          <path d="M 122 40 C 134 26 150 20 165 22 C 162 34 156 46 146 56 C 151 44 154 34 152 29 C 142 30 132 34 122 40 Z"
                fill="#111827" stroke="url(#${uid}-claw-glow)" stroke-width="2.2"/>

          <!-- Vuốt 3: Giữa trái (9h) -->
          <path d="M 32 94 C 24 85 20 75 21 67 C 31 64 42 66 53 71 C 41 70 33 72 30 76 C 30 81 31 87 32 94 Z"
                fill="#111827" stroke="url(#${uid}-claw-glow)" stroke-width="2.1"/>

          <!-- Vuốt 4: Phải (3-4h) -->
          <path d="M 157 74 C 173 84 180 103 173 121 C 166 134 152 140 139 141 C 151 133 160 124 163 113 C 166 101 163 87 157 74 Z"
                fill="#111827" stroke="url(#${uid}-claw-glow)" stroke-width="2.3"/>

          <!-- Vuốt 5: Dưới trái (7-8h) -->
          <path d="M 60 132 C 47 141 37 154 35 168 C 47 167 57 161 63 151 C 54 155 47 157 44 155 C 46 147 52 140 60 132 Z"
                fill="#111827" stroke="url(#${uid}-claw-glow)" stroke-width="2.2"/>

          <!-- Vuốt 6: Dưới đáy (6h) -->
          <path d="M 118 144 C 122 162 113 177 96 184 C 92 178 90 172 91 167 C 102 168 110 162 114 154 C 116 150 117 147 118 144 Z"
                fill="#111827" stroke="url(#${uid}-claw-glow)" stroke-width="2.2"/>
        </g>
      </svg>`;

    default:
      return '';
  }
}
