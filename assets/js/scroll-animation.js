(() => {
  const canvas = document.querySelector('#scroll-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  const TOTAL_FRAMES = 299;
  const FRAME_DIR = 'assets/scroll-sequence/';
  const FRAME_PREFIX = 'ezgif-frame-';
  const FRAME_EXT = '.jpg';

  const frameUrl = index => {
    const num = String(index).padStart(3, '0');
    return `${FRAME_DIR}${FRAME_PREFIX}${num}${FRAME_EXT}`;
  };

  const images = new Array(TOTAL_FRAMES);
  let loadedCount = 0;
  let targetProgress = 0;
  let currentProgress = 0;
  let lastDrawnIndex = -1;
  let isTicking = false;

  // Responsive canvas sizing
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    lastDrawnIndex = -1; // Force redraw on resize
    drawFrame(Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(currentProgress * (TOTAL_FRAMES - 1)))));
  }

  // Draw image with aspect ratio 'cover'
  function drawImageCover(img) {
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

    ctx.drawImage(img, ox, oy, rw, rh);
  }

  // Draw specific frame or fallback to nearest loaded frame
  function drawFrame(index) {
    if (index === lastDrawnIndex && loadedCount === TOTAL_FRAMES) return;

    let img = images[index];
    if (!img || !img.complete || !img.naturalWidth) {
      // Find nearest loaded frame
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
      img = nearest;
    }

    if (img) {
      drawImageCover(img);
      lastDrawnIndex = index;
    }
  }

  // Preload frame helper
  function loadFrame(i) {
    if (images[i]) return images[i];
    const img = new Image();
    img.src = frameUrl(i + 1);
    img.onload = () => {
      loadedCount++;
      if (i === 0 && lastDrawnIndex === -1) {
        drawFrame(0);
      }
    };
    images[i] = img;
    return img;
  }

  // Progressive frame loading strategy:
  // 1. Load frame 1 immediately
  // 2. Load evenly spaced keyframes across the sequence
  // 3. Load all remaining frames progressively
  function preloadSequence() {
    loadFrame(0); // First frame

    // Keyframes every 6 frames for instant responsiveness
    for (let i = 5; i < TOTAL_FRAMES; i += 6) {
      loadFrame(i);
    }

    // Load rest in idle chunks or background timeouts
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
            setTimeout(nextBatch, 25);
          }
        }
      }
      nextBatch();
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(loadRemaining);
    } else {
      setTimeout(loadRemaining, 100);
    }
  }

  // Smooth scroll interpolation loop (LERP)
  function updateScrollTarget() {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    targetProgress = scrollHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollHeight)) : 0;
    if (!isTicking) {
      isTicking = true;
      requestAnimationFrame(animationLoop);
    }
  }

  function animationLoop() {
    // Easing factor: 0.08 creates a fluid, organic glide
    const diff = targetProgress - currentProgress;
    currentProgress += diff * 0.085;

    const frameIdx = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(currentProgress * (TOTAL_FRAMES - 1))));
    drawFrame(frameIdx);

    // Continue loop until close enough, then snap and sleep
    if (Math.abs(diff) > 0.0002) {
      requestAnimationFrame(animationLoop);
    } else {
      currentProgress = targetProgress;
      drawFrame(Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(currentProgress * (TOTAL_FRAMES - 1)))));
      isTicking = false;
    }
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
