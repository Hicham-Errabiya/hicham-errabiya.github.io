(() => {
  const canvas = document.querySelector('#scroll-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  const TOTAL_FRAMES = 120;
  const FRAME_DIR = 'assets/scroll-sequence-futuristic/';
  const FRAME_PREFIX = 'ezgif-frame-';
  const FRAME_EXT = '.jpg';

  const frameUrl = index => {
    const num = String(index).padStart(3, '0');
    return `${FRAME_DIR}${FRAME_PREFIX}${num}${FRAME_EXT}`;
  };

  const images = new Array(TOTAL_FRAMES);
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let loadedCount = 0;
  let targetProgress = 0;
  let currentProgress = 0;
  let lastRenderedPosition = -1;
  let isTicking = false;
  let lastTimestamp = 0;

  // Responsive Retina canvas sizing
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    lastRenderedPosition = -1;
    drawBlendedFrame(currentProgress * (TOTAL_FRAMES - 1));
  }

  // Draw image using cover scaling (preserves exact cinematic framing)
  function drawImageCover(img, opacity) {
    if (!img || !img.complete || !img.naturalWidth) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const imgRatio = iw / ih;
    const canvasRatio = cw / ch;

    let rw, rh, ox, oy;
    if (canvasRatio > imgRatio) {
      rw = cw;
      rh = cw / imgRatio;
      ox = 0;
      oy = (ch - rh) / 2;
    } else {
      rh = ch;
      rw = ch * imgRatio;
      ox = (cw - rw) / 2;
      oy = 0;
    }

    ctx.globalAlpha = opacity;
    ctx.drawImage(img, ox, oy, rw, rh);
  }

  function findNearestLoaded(index) {
    let nearest = null;
    let minDiff = Infinity;
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      if (images[i] && images[i].complete && images[i].naturalWidth) {
        const diff = Math.abs(i - index);
        if (diff < minDiff) {
          minDiff = diff;
          nearest = images[i];
        }
      }
    }
    return nearest;
  }

  // Cinematic sub-frame optical crossfade rendering between adjacent frames
  function drawBlendedFrame(exactFrame) {
    const clamped = Math.min(TOTAL_FRAMES - 1, Math.max(0, exactFrame));
    if (Math.abs(clamped - lastRenderedPosition) < 0.001 && loadedCount === TOTAL_FRAMES) {
      return;
    }

    const idxA = Math.floor(clamped);
    const idxB = Math.min(TOTAL_FRAMES - 1, idxA + 1);
    const frac = clamped - idxA;

    const imgA = images[idxA] || loadFrame(idxA);
    const imgB = idxB !== idxA ? (images[idxB] || loadFrame(idxB)) : imgA;
    const readyA = imgA && imgA.complete && imgA.naturalWidth;
    const readyB = imgB && imgB.complete && imgB.naturalWidth;

    if (readyA) {
      drawImageCover(imgA, 1);
      if (readyB && idxB !== idxA && frac > 0.004) {
        drawImageCover(imgB, frac);
      }
      ctx.globalAlpha = 1;
      lastRenderedPosition = clamped;
    } else {
      const fallback = findNearestLoaded(Math.round(clamped));
      if (fallback) {
        drawImageCover(fallback, 1);
        ctx.globalAlpha = 1;
        lastRenderedPosition = clamped;
      }
    }
  }

  // Preload helper
  function loadFrame(i) {
    if (images[i]) return images[i];
    const img = new Image();
    img.decoding = 'async';
    img.src = frameUrl(i + 1);
    img.onload = () => {
      loadedCount++;
      const currentExact = currentProgress * (TOTAL_FRAMES - 1);
      if (lastRenderedPosition === -1 || Math.abs(i - currentExact) <= 1.5) {
        lastRenderedPosition = -1;
        drawBlendedFrame(currentExact);
      }
    };
    images[i] = img;
    return img;
  }

  // Progressive preloading:
  // 1. Frame 0 immediately for instant first paint
  // 2. After page load (non-blocking), load keyframes every 4 frames, then remaining frames in idle batches
  function preloadSequence() {
    loadFrame(0);

    const startBackgroundPreload = () => {
      loadFrame(TOTAL_FRAMES - 1);

      for (let i = 4; i < TOTAL_FRAMES - 1; i += 4) {
        loadFrame(i);
      }

      const loadRemaining = () => {
        let index = 1;
        function nextBatch() {
          let count = 0;
          while (index < TOTAL_FRAMES && count < 8) {
            if (!images[index]) loadFrame(index);
            index++;
            count++;
          }
          if (index < TOTAL_FRAMES) {
            if ('requestIdleCallback' in window) {
              requestIdleCallback(nextBatch);
            } else {
              setTimeout(nextBatch, 20);
            }
          }
        }
        nextBatch();
      };

      if ('requestIdleCallback' in window) {
        requestIdleCallback(loadRemaining);
      } else {
        setTimeout(loadRemaining, 80);
      }
    };

    if (document.readyState === 'complete') {
      startBackgroundPreload();
    } else {
      window.addEventListener('load', startBackgroundPreload, { once: true });
    }
  }

  // Scroll target updater
  function updateScrollTarget() {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    targetProgress = scrollHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollHeight)) : 0;
    if (!isTicking) {
      isTicking = true;
      lastTimestamp = performance.now();
      requestAnimationFrame(animationLoop);
    }
  }

  // Frame-rate independent cinematic smoothing loop
  function animationLoop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
    lastTimestamp = now;

    const diff = targetProgress - currentProgress;
    if (prefersReducedMotion || Math.abs(diff) <= 0.00015) {
      currentProgress = targetProgress;
      drawBlendedFrame(currentProgress * (TOTAL_FRAMES - 1));
      isTicking = false;
      return;
    }

    // Exponential damping (~5.2/s) delivers a buttery, cinema-dolly glide at any refresh rate
    const smoothing = 1 - Math.exp(-dt * 5.2);
    currentProgress += diff * smoothing;
    drawBlendedFrame(currentProgress * (TOTAL_FRAMES - 1));

    requestAnimationFrame(animationLoop);
  }

  window.addEventListener('scroll', updateScrollTarget, { passive: true });
  window.addEventListener('resize', () => {
    resizeCanvas();
    updateScrollTarget();
  }, { passive: true });

  // Initialize
  resizeCanvas();
  preloadSequence();
  updateScrollTarget();
})();
