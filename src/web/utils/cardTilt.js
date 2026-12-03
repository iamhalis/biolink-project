/**
 * Trả về đoạn script tạo hiệu ứng nghiêng khung nhẹ (vài độ) theo vị trí con trỏ chuột.
 */
export function getCardTiltScript() {
  return `
    function attachCardMouseTilt(card, options = {}) {
      if (!card || card.dataset.tiltBound === '1') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

      card.dataset.tiltBound = '1';
      card.style.willChange = 'transform';

      const maxTilt = typeof options.maxTilt === 'number' ? options.maxTilt : 4;
      const scope = options.scope || document;
      const perspective = options.perspective || 1100;

      let targetRx = 0;
      let targetRy = 0;
      let currentRx = 0;
      let currentRy = 0;
      let rafId = null;

      function render() {
        currentRx += (targetRx - currentRx) * 0.12;
        currentRy += (targetRy - currentRy) * 0.12;

        if (Math.abs(targetRx - currentRx) < 0.005 && Math.abs(targetRy - currentRy) < 0.005) {
          currentRx = targetRx;
          currentRy = targetRy;
          if (currentRx === 0 && currentRy === 0) {
            card.style.transform = '';
            rafId = null;
            return;
          }
        }

        card.style.transform = \`perspective(\${perspective}px) rotateX(\${currentRx.toFixed(3)}deg) rotateY(\${currentRy.toFixed(3)}deg)\`;
        rafId = requestAnimationFrame(render);
      }

      function startLoop() {
        if (!rafId) rafId = requestAnimationFrame(render);
      }

      function onMove(e) {
        const rect = card.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        let refW = window.innerWidth * 0.38;
        let refH = window.innerHeight * 0.38;
        if (scope !== document && typeof scope.getBoundingClientRect === 'function') {
          const scopeRect = scope.getBoundingClientRect();
          refW = scopeRect.width * 0.45;
          refH = scopeRect.height * 0.45;
        }

        const rxRadius = Math.max(rect.width * 0.85, refW, 1);
        const ryRadius = Math.max(rect.height * 0.65, refH, 1);

        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / rxRadius));
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / ryRadius));

        targetRx = -ny * maxTilt;
        targetRy = nx * maxTilt;
        startLoop();
      }

      function resetTilt() {
        targetRx = 0;
        targetRy = 0;
        startLoop();
      }

      scope.addEventListener('mousemove', onMove, { passive: true });
      scope.addEventListener('mouseleave', resetTilt);
      if (scope === document) {
        window.addEventListener('blur', resetTilt);
      }
    }
  `;
}
