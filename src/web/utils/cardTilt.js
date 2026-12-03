/**
 * Trả về đoạn script tạo hiệu ứng nghiêng & dịch chuyển khung nhẹ theo vị trí con trỏ chuột.
 */
export function getCardTiltScript() {
  return `
    function attachCardMouseTilt(card, options = {}) {
      if (!card || card.dataset.tiltBound === '1') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!window.matchMedia('(any-pointer: fine)').matches) return;

      card.dataset.tiltBound = '1';
      card.style.willChange = 'transform';

      const maxTilt = typeof options.maxTilt === 'number' ? options.maxTilt : 7.5;
      const maxShift = typeof options.maxShift === 'number' ? options.maxShift : 10;
      const scope = options.scope || document;
      const perspective = options.perspective || 850;

      let targetRx = 0;
      let targetRy = 0;
      let targetTx = 0;
      let targetTy = 0;
      let currentRx = 0;
      let currentRy = 0;
      let currentTx = 0;
      let currentTy = 0;
      let rafId = null;

      function render() {
        const ease = 0.16;
        currentRx += (targetRx - currentRx) * ease;
        currentRy += (targetRy - currentRy) * ease;
        currentTx += (targetTx - currentTx) * ease;
        currentTy += (targetTy - currentTy) * ease;

        const done =
          Math.abs(targetRx - currentRx) < 0.01 &&
          Math.abs(targetRy - currentRy) < 0.01 &&
          Math.abs(targetTx - currentTx) < 0.05 &&
          Math.abs(targetTy - currentTy) < 0.05;

        if (done) {
          currentRx = targetRx;
          currentRy = targetRy;
          currentTx = targetTx;
          currentTy = targetTy;
          if (currentRx === 0 && currentRy === 0 && currentTx === 0 && currentTy === 0) {
            card.style.transform = '';
            rafId = null;
            return;
          }
        }

        card.style.transform = \`perspective(\${perspective}px) translate3d(\${currentTx.toFixed(2)}px, \${currentTy.toFixed(2)}px, 0) rotateX(\${currentRx.toFixed(3)}deg) rotateY(\${currentRy.toFixed(3)}deg)\`;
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

        let refW = Math.min(window.innerWidth * 0.35, 500);
        let refH = Math.min(window.innerHeight * 0.35, 420);
        if (scope !== document && typeof scope.getBoundingClientRect === 'function') {
          const scopeRect = scope.getBoundingClientRect();
          refW = scopeRect.width * 0.4;
          refH = scopeRect.height * 0.4;
        }

        const rxRadius = Math.max(rect.width * 0.6, refW, 1);
        const ryRadius = Math.max(rect.height * 0.55, refH, 1);

        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / rxRadius));
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / ryRadius));

        targetRx = -ny * maxTilt;
        targetRy = nx * maxTilt;
        targetTx = nx * maxShift;
        targetTy = ny * maxShift;
        startLoop();
      }

      function resetTilt() {
        targetRx = 0;
        targetRy = 0;
        targetTx = 0;
        targetTy = 0;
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
