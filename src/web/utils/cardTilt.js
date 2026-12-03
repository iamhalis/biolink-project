/**
 * Trả về đoạn script tạo hiệu ứng khung nghiêng 3D nhìn theo con trỏ chuột
 * mà không dịch chuyển vị trí hay làm mất/cắt nội dung bên trong khung.
 */
export function getCardTiltScript() {
  return `
    function attachCardMouseTilt(card, options = {}) {
      if (!card) return null;
      if (card.dataset.tiltBound === '1' && card.__tiltController) {
        return card.__tiltController;
      }

      card.dataset.tiltBound = '1';
      card.style.transformOrigin = 'center center';

      let isEnabled = options.enabled !== false;
      let maxTilt = typeof options.maxTilt === 'number' ? options.maxTilt : 14;
      const scope = options.scope || document;
      const perspective = options.perspective || 750;

      let targetRx = 0;
      let targetRy = 0;
      let currentRx = 0;
      let currentRy = 0;
      let rafId = null;

      function render() {
        const ease = 0.16;
        currentRx += (targetRx - currentRx) * ease;
        currentRy += (targetRy - currentRy) * ease;

        const done =
          Math.abs(targetRx - currentRx) < 0.02 &&
          Math.abs(targetRy - currentRy) < 0.02;

        if (done) {
          currentRx = targetRx;
          currentRy = targetRy;
          if (currentRx === 0 && currentRy === 0) {
            card.style.transform = '';
            rafId = null;
            return;
          }
        }

        card.style.transform = \`perspective(\${perspective}px) rotateX(\${currentRx.toFixed(2)}deg) rotateY(\${currentRy.toFixed(2)}deg)\`;
        rafId = requestAnimationFrame(render);
      }

      function startLoop() {
        if (!rafId) rafId = requestAnimationFrame(render);
      }

      function onMove(e) {
        if (!isEnabled || e.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        let rxRadius = Math.min(Math.max(rect.width * 0.6, 220), 420);
        let ryRadius = Math.min(Math.max(rect.height * 0.55, 220), 380);
        if (scope !== document && typeof scope.getBoundingClientRect === 'function') {
          const scopeRect = scope.getBoundingClientRect();
          rxRadius = Math.max(rect.width * 0.55, scopeRect.width * 0.35, 1);
          ryRadius = Math.max(rect.height * 0.55, scopeRect.height * 0.35, 1);
        }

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

      scope.addEventListener('pointermove', onMove, { passive: true });
      scope.addEventListener('pointerleave', resetTilt);
      scope.addEventListener('mouseleave', resetTilt);
      if (scope === document) {
        window.addEventListener('blur', resetTilt);
      }

      const controller = {
        setEnabled(next) {
          isEnabled = Boolean(next);
          if (!isEnabled) {
            targetRx = 0;
            targetRy = 0;
            currentRx = 0;
            currentRy = 0;
            if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
            card.style.transform = '';
          }
        },
        setMaxTilt(nextTilt) {
          const parsed = Number(nextTilt);
          if (!Number.isFinite(parsed)) return;
          maxTilt = Math.max(1, Math.min(25, parsed));
        }
      };
      card.__tiltController = controller;
      return controller;
    }
  `;
}
