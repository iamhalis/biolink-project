/**
 * Trả về đoạn script tạo hiệu ứng khung nghiêng nhẹ để nhìn theo con trỏ chuột
 * mà không dịch chuyển vị trí hay làm mất/cắt nội dung bên trong khung.
 */
export function getCardTiltScript() {
  return `
    function attachCardMouseTilt(card, options = {}) {
      if (!card || card.dataset.tiltBound === '1') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!window.matchMedia('(any-pointer: fine)').matches) return;

      card.dataset.tiltBound = '1';
      card.style.transformOrigin = 'center center';

      const maxTilt = typeof options.maxTilt === 'number' ? options.maxTilt : 5;
      const scope = options.scope || document;
      const perspective = options.perspective || 1200;

      let targetRx = 0;
      let targetRy = 0;
      let currentRx = 0;
      let currentRy = 0;
      let rafId = null;

      function render() {
        const ease = 0.14;
        currentRx += (targetRx - currentRx) * ease;
        currentRy += (targetRy - currentRy) * ease;

        const done =
          Math.abs(targetRx - currentRx) < 0.01 &&
          Math.abs(targetRy - currentRy) < 0.01;

        if (done) {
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

        let refW = Math.min(window.innerWidth * 0.38, 480);
        let refH = Math.min(window.innerHeight * 0.38, 420);
        if (scope !== document && typeof scope.getBoundingClientRect === 'function') {
          const scopeRect = scope.getBoundingClientRect();
          refW = scopeRect.width * 0.42;
          refH = scopeRect.height * 0.42;
        }

        const rxRadius = Math.max(rect.width * 0.65, refW, 1);
        const ryRadius = Math.max(rect.height * 0.65, refH, 1);

        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / rxRadius));
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / ryRadius));

        // Mặt khung hướng về phía con trỏ chuột (nhìn theo chuột)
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
