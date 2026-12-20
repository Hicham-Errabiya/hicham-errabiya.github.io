/**
 * HUD & Interactive Effects:
 * - Glowing Purple Cursor (#c084fc) with lag & mix-blend-screen
 * - Text Scramble on nav link hover
 * - Interactive Accordions for "What I Do"
 * - Interactive Carousel for "My Work"
 * - Document Resume download handler
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. GLOWING PURPLE CURSOR (#c084fc)
  // =========================================================================
  function initCustomCursor() {
    // Only enable on devices with fine pointer (mouse), not touch
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let cursor = document.getElementById('custom-cursor');
    let cursorHalo = document.getElementById('custom-cursor-halo');

    if (!cursor) {
      cursor = document.createElement('div');
      cursor.id = 'custom-cursor';
      document.body.appendChild(cursor);
    }

    if (!cursorHalo) {
      cursorHalo = document.createElement('div');
      cursorHalo.id = 'custom-cursor-halo';
      document.body.appendChild(cursorHalo);
    }

    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;
    let haloX = -100;
    let haloY = -100;
    let isHovering = false;

    window.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }, { passive: true });

    // Track interactive element hover
    const interactiveSelector = 'a, button, input, select, textarea, [role="button"], .accordion-header, .carousel-btn, .project-card-interactive';
    
    document.addEventListener('mouseover', e => {
      if (e.target.closest(interactiveSelector)) {
        isHovering = true;
        cursor.classList.add('is-hover');
        cursorHalo.classList.add('is-hover');
      }
    });

    document.addEventListener('mouseout', e => {
      if (e.target.closest(interactiveSelector)) {
        isHovering = false;
        cursor.classList.remove('is-hover');
        cursorHalo.classList.remove('is-hover');
      }
    });

    function renderCursor() {
      // Direct fast follow for inner dot
      cursorX += (mouseX - cursorX) * 0.45;
      cursorY += (mouseY - cursorY) * 0.45;
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;

      // Smooth delayed lag for outer luminous ring
      haloX += (mouseX - haloX) * 0.18;
      haloY += (mouseY - haloY) * 0.18;
      cursorHalo.style.transform = `translate3d(${haloX}px, ${haloY}px, 0)`;

      requestAnimationFrame(renderCursor);
    }

    requestAnimationFrame(renderCursor);
  }

  // =========================================================================
  // 2. TEXT SCRAMBLE ON NAV HOVER
  // =========================================================================
  class TextScrambler {
    constructor(el) {
      this.el = el;
      this.chars = '!<>-_\\/[]{}—=+*^?#________';
      this.update = this.update.bind(this);
    }

    setText(newText) {
      const oldText = this.el.innerText;
      const length = Math.max(oldText.length, newText.length);
      const promise = new Promise(resolve => this.resolve = resolve);
      this.queue = [];
      for (let i = 0; i < length; i++) {
        const from = oldText[i] || '';
        const to = newText[i] || '';
        const start = Math.floor(Math.random() * 20);
        const end = start + Math.floor(Math.random() * 20);
        this.queue.push({ from, to, start, end });
      }
      cancelAnimationFrame(this.frameRequest);
      this.frame = 0;
      this.update();
      return promise;
    }

    update() {
      let output = '';
      let complete = 0;
      for (let i = 0, n = this.queue.length; i < n; i++) {
        let { from, to, start, end, char } = this.queue[i];
        if (this.frame >= end) {
          complete++;
          output += to;
        } else if (this.frame >= start) {
          if (!char || Math.random() < 0.28) {
            char = this.chars[Math.floor(Math.random() * this.chars.length)];
            this.queue[i].char = char;
          }
          output += `<span class="scramble-char">${char}</span>`;
        } else {
          output += from;
        }
      }
      this.el.innerHTML = output;
      if (complete === this.queue.length) {
        this.resolve();
      } else {
        this.frameRequest = requestAnimationFrame(this.update);
        this.frame++;
      }
    }
  }

  function initTextScramble() {
    document.querySelectorAll('.hud-nav a, .nav-menu a').forEach(link => {
      const scrambler = new TextScrambler(link);
      link.addEventListener('mouseenter', () => {
        if (document.documentElement.lang === 'ar') return;
        const key = link.dataset.i18n;
        const dict = window.portfolioExtraTranslations?.[document.documentElement.lang];
        const targetText = (key && dict && dict[key]) ? dict[key] : link.textContent.trim();
        scrambler.setText(targetText);
      });
    });
  }

  // =========================================================================
  // 3. INTERACTIVE ACCORDIONS ("WHAT I DO")
  // =========================================================================
  function initAccordions() {
    const accordions = document.querySelectorAll('.accordion-item');
    accordions.forEach(item => {
      const header = item.querySelector('.accordion-header');
      if (!header) return;

      header.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        // Close siblings
        accordions.forEach(other => {
          other.classList.remove('is-open');
          const body = other.querySelector('.accordion-body');
          if (body) body.style.maxHeight = null;
        });

        // Toggle current
        if (!isOpen) {
          item.classList.add('is-open');
          const body = item.querySelector('.accordion-body');
          if (body) {
            body.style.maxHeight = body.scrollHeight + 'px';
          }
        }
      });
    });

    // Open first by default
    const first = document.querySelector('.accordion-item');
    if (first) {
      first.classList.add('is-open');
      const body = first.querySelector('.accordion-body');
      if (body) body.style.maxHeight = body.scrollHeight + 'px';
    }
  }

  // =========================================================================
  // 4. INTERACTIVE PROJECT CAROUSEL ("MY WORK")
  // =========================================================================
  function initProjectCarousel() {
    const track = document.querySelector('.carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');
    const indicators = document.querySelectorAll('.carousel-indicator');

    if (!track || slides.length === 0) return;

    let currentIndex = 0;

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      indicators.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === currentIndex);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
    }

    indicators.forEach((dot, idx) => {
      dot.addEventListener('click', () => goToSlide(idx));
    });

    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', e => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) goToSlide(currentIndex + 1);
        else goToSlide(currentIndex - 1);
      }
    }, { passive: true });
  }

  // =========================================================================
  // 5. RESUME DOWNLOAD HANDLER
  // =========================================================================
  function initResumeDownload() {
    document.querySelectorAll('.resume-btn, [data-action="download-resume"]').forEach(btn => {
      btn.addEventListener('click', e => {
        // Fallback or explicit trigger to download CV
        const cvPath = 'assets/docs/CV-Er-Rabiya-Hicham.pdf?v=20261219b';
        const link = document.createElement('a');
        link.href = cvPath;
        link.download = 'CV_Er-Rabiya_Hicham.pdf';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    });
  }


  // =========================================================================
  // 6. FLOATING BOTTOM HUD DOCK & FLUID SCROLL LINE
  // =========================================================================
  function initBottomHudDock() {
    const dock = document.getElementById('bottom-hud-dock');
    if (!dock) return;

    const dockTrack = document.getElementById('bottom-dock-track');
    const dockLine = document.getElementById('bottom-dock-line');
    const dockItems = dock.querySelectorAll('.bottom-dock-item');
    const progressBar = document.getElementById('bottom-dock-progress-bar');

    // Section targets matching reorganized portfolio structure
    const sectionIds = ['home', 'about', 'formation', 'work', 'stages', 'competences', 'certifications', 'contact'];
    const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

    function updateDockLine(targetItem) {
      if (!targetItem || !dockLine || !dockTrack) return;
      const itemRect = targetItem.getBoundingClientRect();
      const trackRect = dockTrack.getBoundingClientRect();
      const leftOffset = itemRect.left - trackRect.left + dockTrack.scrollLeft;
      dockLine.style.left = leftOffset + 'px';
      dockLine.style.width = itemRect.width + 'px';
    }

    // ScrollSpy to update active item and fluid line automatically on scroll
    function onScroll() {
      // 1. Overall scroll progress bar on the dock
      const scrollTotal = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar) {
        const progress = scrollTotal > 0 ? (window.scrollY / scrollTotal) * 100 : 0;
        progressBar.style.width = Math.min(100, Math.max(0, progress)) + '%';
      }

      // 2. Active section detection (using exact document-relative coordinates)
      const scrollPos = window.scrollY + 180;
      let currentSectionId = 'home';
      if (scrollTotal > 0 && window.scrollY >= scrollTotal - 24 && sections.length > 0) {
        currentSectionId = sections[sections.length - 1].id;
      } else {
        for (let i = 0; i < sections.length; i++) {
          const sec = sections[i];
          const secTop = sec.getBoundingClientRect().top + window.scrollY;
          if (secTop <= scrollPos) {
            currentSectionId = sec.id;
          }
        }
      }

      let activeItem = null;
      dockItems.forEach(item => {
        if (item.dataset.section === currentSectionId) {
          item.classList.add('is-active');
          activeItem = item;
        } else {
          item.classList.remove('is-active');
        }
      });

      if (activeItem) {
        updateDockLine(activeItem);
      }
    }

    // Mouse proximity: elevate / highlight dock when cursor is near bottom of screen
    window.addEventListener('mousemove', e => {
      if (e.clientY > window.innerHeight - 130) {
        dock.classList.add('is-hovered');
      } else {
        dock.classList.remove('is-hovered');
      }
    }, { passive: true });

    dock.addEventListener('mouseenter', () => dock.classList.add('is-hovered'));
    dock.addEventListener('mouseleave', () => {
      dock.classList.remove('is-hovered');
      const activeItem = dock.querySelector('.bottom-dock-item.is-active');
      if (activeItem) updateDockLine(activeItem);
    });

    // Item hover & click interactions
    dockItems.forEach(item => {
      item.addEventListener('mouseenter', () => {
        updateDockLine(item);
      });

      item.addEventListener('mouseleave', () => {
        const activeItem = dock.querySelector('.bottom-dock-item.is-active');
        if (activeItem) updateDockLine(activeItem);
      });

      item.addEventListener('click', e => {
        e.preventDefault();
        const targetId = item.getAttribute('href');
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      const activeItem = dock.querySelector('.bottom-dock-item.is-active');
      if (activeItem) updateDockLine(activeItem);
    });

    // Language change re-alignment
    window.addEventListener('portfolio:languagechange', () => {
      setTimeout(() => {
        const activeItem = dock.querySelector('.bottom-dock-item.is-active');
        if (activeItem) updateDockLine(activeItem);
      }, 100);
    });

    // Initial position
    setTimeout(onScroll, 120);
    setTimeout(onScroll, 500);
  }

  // Initialize all components on DOM ready
  function initAll() {
    initCustomCursor();
    initTextScramble();
    initAccordions();
    initProjectCarousel();
    initResumeDownload();
    initBottomHudDock();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
