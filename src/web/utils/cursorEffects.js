export const CURSOR_EFFECTS = [
  {
    id: 'none',
    name: 'Không dùng',
    icon: '🚫',
    description: 'Con trỏ mặc định, không có hiệu ứng.'
  },
  {
    id: 'dots',
    name: 'Chấm sáng',
    icon: '⚪',
    description: 'Chuỗi chấm trắng phát sáng dịu bám theo chuột.'
  },
  {
    id: 'sparkle',
    name: 'Kim tuyến',
    icon: '✨',
    description: 'Sao lấp lánh nhỏ rơi nhẹ theo đường chuột.'
  },
  {
    id: 'glow',
    name: 'Vòng sáng',
    icon: '🫧',
    description: 'Quầng sáng mờ & điểm tâm theo chuột êm mượt.'
  },
  {
    id: 'snow',
    name: 'Tuyết rơi',
    icon: '❄️',
    description: 'Hạt tuyết trắng nhỏ đung đưa theo con trỏ.'
  },
  {
    id: 'bubble',
    name: 'Bong bóng',
    icon: '🫧',
    description: 'Vòng bong bóng mảnh nổi nhẹ và tan dần.'
  }
];

export const VALID_CURSOR_EFFECT_IDS = new Set(CURSOR_EFFECTS.map(e => e.id));

export function sanitizeCursorEffect(value) {
  if (typeof value !== 'string') return 'none';
  const clean = value.trim().toLowerCase();
  return VALID_CURSOR_EFFECT_IDS.has(clean) ? clean : 'none';
}

/**
 * Trả về đoạn script dùng chung để render hiệu ứng di chuyển chuột trên canvas.
 * Hỗ trợ đổi hiệu ứng trực tiếp (setEffect) cho cả trang công khai lẫn preview Dashboard.
 */
export function getCursorEffectScript() {
  return `
    function attachCursorEffect(canvas, options = {}) {
      if (!canvas) return null;
      if (canvas.dataset.cursorBound === '1' && canvas.__cursorController) {
        return canvas.__cursorController;
      }
      canvas.dataset.cursorBound = '1';

      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      const scope = options.scope || window;
      const isGlobal = scope === window || scope === document;
      let currentEffect = options.effect || 'none';
      let particles = [];
      let rafId = null;
      let lastSpawnX = null;
      let lastSpawnY = null;
      let lastSpawnTime = 0;

      // Trạng thái riêng cho hiệu ứng glow
      const glowState = { active: false, tx: 0, ty: 0, x: 0, y: 0, alpha: 0 };

      function syncCanvasSize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let w, h;
        if (isGlobal) {
          w = window.innerWidth;
          h = window.innerHeight;
        } else {
          const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : canvas.getBoundingClientRect();
          w = canvas.clientWidth || rect.width || 0;
          h = canvas.clientHeight || rect.height || 0;
        }
        if (w <= 0 || h <= 0) return null;

        if (isGlobal) {
          canvas.style.width = w + 'px';
          canvas.style.height = h + 'px';
        } else {
          canvas.style.width = '100%';
          canvas.style.height = '100%';
        }

        const targetW = Math.round(w * dpr);
        const targetH = Math.round(h * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { w, h };
      }

      function getLocalPoint(e) {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        if (isGlobal) {
          return { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }
        const w = canvas.clientWidth || rect.width;
        const h = canvas.clientHeight || rect.height;
        return {
          x: ((e.clientX - rect.left) / rect.width) * w,
          y: ((e.clientY - rect.top) / rect.height) * h
        };
      }

      function spawnForEffect(x, y, dist) {
        const now = performance.now();
        if (currentEffect === 'dots') {
          if (dist < 3 && now - lastSpawnTime < 18) return;
          particles.push({
            kind: 'dot',
            x,
            y,
            vx: 0,
            vy: 0,
            r: 3.8,
            life: 1,
            decay: 0.024
          });
          if (Math.random() < 0.25) {
            particles.push({
              kind: 'dot',
              x: x + (Math.random() - 0.5) * 18,
              y: y + (Math.random() - 0.5) * 18,
              vx: (Math.random() - 0.5) * 0.2,
              vy: (Math.random() - 0.5) * 0.2,
              r: 1.1 + Math.random() * 0.9,
              life: 0.85,
              decay: 0.028
            });
          }
        } else if (currentEffect === 'sparkle') {
          if (dist < 6 && now - lastSpawnTime < 28) return;
          const colors = ['#ffffff', '#fef08a', '#bae6fd', '#f5d0fe'];
          const count = dist > 20 ? 2 : 1;
          for (let i = 0; i < count; i++) {
            particles.push({
              kind: 'sparkle',
              x: x + (Math.random() - 0.5) * 14,
              y: y + (Math.random() - 0.5) * 14,
              vx: (Math.random() - 0.5) * 0.8,
              vy: 0.35 + Math.random() * 0.7,
              size: 3.5 + Math.random() * 3.5,
              rot: Math.random() * Math.PI,
              vrot: (Math.random() - 0.5) * 0.08,
              color: colors[Math.floor(Math.random() * colors.length)],
              life: 1,
              decay: 0.02 + Math.random() * 0.015
            });
          }
        } else if (currentEffect === 'snow') {
          if (dist < 7 && now - lastSpawnTime < 30) return;
          particles.push({
            kind: 'snow',
            x: x + (Math.random() - 0.5) * 16,
            y: y + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 0.45,
            vy: 0.65 + Math.random() * 0.85,
            swayPhase: Math.random() * Math.PI * 2,
            r: 1.8 + Math.random() * 2.2,
            life: 1,
            decay: 0.014 + Math.random() * 0.008
          });
        } else if (currentEffect === 'bubble') {
          if (dist < 10 && now - lastSpawnTime < 38) return;
          particles.push({
            kind: 'bubble',
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 0.5,
            vy: -(0.55 + Math.random() * 0.75),
            r: 3 + Math.random() * 4.5,
            grow: 0.06,
            life: 1,
            decay: 0.016 + Math.random() * 0.01
          });
        }
        lastSpawnTime = now;
        if (particles.length > 110) {
          particles.splice(0, particles.length - 110);
        }
      }

      function drawStar(x, y, size, rot, color, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        const inner = size * 0.28;
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? size : inner;
          const a = (i * Math.PI) / 4;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      function frame() {
        const size = syncCanvasSize();
        const w = size ? size.w : canvas.clientWidth;
        const h = size ? size.h : canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        if (currentEffect === 'none') {
          particles = [];
          glowState.alpha = 0;
          rafId = null;
          return;
        }

        if (currentEffect === 'glow') {
          const targetAlpha = glowState.active ? 1 : 0;
          glowState.x += (glowState.tx - glowState.x) * 0.22;
          glowState.y += (glowState.ty - glowState.y) * 0.22;
          glowState.alpha += (targetAlpha - glowState.alpha) * 0.14;

          if (glowState.alpha > 0.01) {
            const rad = isGlobal ? 95 : 58;
            const grad = ctx.createRadialGradient(glowState.x, glowState.y, 0, glowState.x, glowState.y, rad);
            grad.addColorStop(0, \`rgba(255, 255, 255, \${(0.28 * glowState.alpha).toFixed(3)})\`);
            grad.addColorStop(0.45, \`rgba(255, 255, 255, \${(0.1 * glowState.alpha).toFixed(3)})\`);
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(glowState.x, glowState.y, rad, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.globalAlpha = 0.75 * glowState.alpha;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(glowState.x, glowState.y, isGlobal ? 14 : 10, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(glowState.tx, glowState.ty, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        const next = [];
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.life -= p.decay;
          if (p.life <= 0) continue;

          if (p.kind === 'dot') {
            p.x += p.vx;
            p.y += p.vy;
            const radius = Math.max(0.35, p.r * p.life);
            ctx.save();
            ctx.globalAlpha = Math.min(1, p.life * 0.95);
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (p.kind === 'sparkle') {
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.vrot;
            drawStar(p.x, p.y, p.size * (0.45 + 0.55 * p.life), p.rot, p.color, p.life);
          } else if (p.kind === 'snow') {
            p.swayPhase += 0.08;
            p.x += p.vx + Math.sin(p.swayPhase) * 0.35;
            p.y += p.vy;
            ctx.save();
            ctx.globalAlpha = p.life * 0.9;
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = 'rgba(255,255,255,0.75)';
            ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * (0.5 + 0.5 * p.life), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (p.kind === 'bubble') {
            p.x += p.vx;
            p.y += p.vy;
            p.r += p.grow;
            ctx.save();
            ctx.globalAlpha = p.life * 0.8;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          next.push(p);
        }
        particles = next;

        if (particles.length > 0 || (currentEffect === 'glow' && (glowState.active || glowState.alpha > 0.01))) {
          rafId = requestAnimationFrame(frame);
        } else {
          rafId = null;
        }
      }

      function ensureRunning() {
        if (!rafId) rafId = requestAnimationFrame(frame);
      }

      function onMove(e) {
        if (currentEffect === 'none' || e.pointerType === 'touch') return;
        const pt = getLocalPoint(e);
        if (!pt) return;

        if (currentEffect === 'glow') {
          if (!glowState.active) {
            glowState.x = pt.x;
            glowState.y = pt.y;
          }
          glowState.active = true;
          glowState.tx = pt.x;
          glowState.ty = pt.y;
          ensureRunning();
          return;
        }

        const dx = lastSpawnX === null ? 999 : pt.x - lastSpawnX;
        const dy = lastSpawnY === null ? 999 : pt.y - lastSpawnY;
        const dist = Math.hypot(dx, dy);

        // Bổ sung chấm trung gian khi chuột lướt nhanh để dải chấm liền mạch như ảnh mẫu
        if (currentEffect === 'dots' && lastSpawnX !== null && dist > 16 && dist < 140) {
          const steps = Math.min(4, Math.floor(dist / 14));
          for (let s = 1; s < steps; s++) {
            const t = s / steps;
            spawnForEffect(lastSpawnX + dx * t, lastSpawnY + dy * t, 14);
          }
        }

        spawnForEffect(pt.x, pt.y, dist);
        lastSpawnX = pt.x;
        lastSpawnY = pt.y;
        ensureRunning();
      }

      function onLeave() {
        lastSpawnX = null;
        lastSpawnY = null;
        glowState.active = false;
        if (currentEffect === 'glow') ensureRunning();
      }

      const targetEl = isGlobal ? document : scope;
      targetEl.addEventListener('pointermove', onMove, { passive: true });
      targetEl.addEventListener('pointerleave', onLeave);
      targetEl.addEventListener('mouseleave', onLeave);
      if (isGlobal) {
        window.addEventListener('resize', syncCanvasSize, { passive: true });
        window.addEventListener('blur', onLeave);
      }

      syncCanvasSize();

      const controller = {
        setEffect(nextEffect) {
          const valid = ['none', 'dots', 'sparkle', 'glow', 'snow', 'bubble'];
          const safe = valid.includes(nextEffect) ? nextEffect : 'none';
          if (safe === currentEffect) return;
          currentEffect = safe;
          particles = [];
          lastSpawnX = null;
          lastSpawnY = null;
          glowState.active = false;
          if (currentEffect === 'none') {
            glowState.alpha = 0;
          }
          ensureRunning();
        }
      };
      canvas.__cursorController = controller;
      return controller;
    }
  `;
}
