(() => {
  // Master translations from window.portfolioExtraTranslations
  const T = window.portfolioExtraTranslations || {};

  const root = document.documentElement;
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.nav-menu');
  const projectDialog = document.querySelector('#project-dialog');
  const projectDialogContent = document.querySelector('#project-dialog-content');
  const projectPortals = document.querySelectorAll('.project-portal');
  const reducedDoorMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Language management
  function getDict(lang) {
    if (T[lang]) return T[lang];
    if (window.portfolioExtraTranslations && window.portfolioExtraTranslations[lang]) {
      return window.portfolioExtraTranslations[lang];
    }
    return T.fr || T.en || {};
  }

  function setLanguage(value) {
    const lang = (value === 'fr' || value === 'ar' || value === 'en') ? value : 'fr';
    const d = getDict(lang);
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = d.pageTitle || 'Er-rabiya Hicham — Digital Engineer';

    // 1. Text elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (d[key] !== undefined) {
        el.innerHTML = d[key];
      }
    });

    // 2. ARIA labels
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const key = el.dataset.i18nAria;
      if (d[key] !== undefined) {
        el.setAttribute('aria-label', d[key]);
      }
    });

    // 3. Alt text
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const key = el.dataset.i18nAlt;
      if (d[key] !== undefined) {
        el.setAttribute('alt', d[key]);
      }
    });

    // 4. Placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      if (d[key] !== undefined) {
        el.setAttribute('placeholder', d[key]);
      }
    });

    // 5. Sync all language dropdowns
    document.querySelectorAll('.language-select, #language, #mobile-language').forEach(sel => {
      sel.value = lang;
    });

    // 6. Update theme toggle labels
    const isDark = root.dataset.theme === 'dark';
    const themeAria = d[isDark ? 'themeLight' : 'themeDark'] || (lang === 'ar' ? 'تغيير المظهر' : (lang === 'fr' ? 'Changer de thème' : 'Switch theme'));
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.setAttribute('aria-label', themeAria);
    });
    document.querySelectorAll('.theme-toggle-label').forEach(lbl => {
      lbl.textContent = isDark 
        ? (lang === 'ar' ? 'المظهر الفاتح' : (lang === 'fr' ? 'Mode clair' : 'Light mode'))
        : (lang === 'ar' ? 'المظهر الداكن' : (lang === 'fr' ? 'Mode sombre' : 'Dark mode'));
    });

    // 7. Update current year
    document.querySelectorAll('#current-year').forEach(el => el.textContent = new Date().getFullYear());

    // 8. Persist preference
    try {
      localStorage.setItem('portfolio-language', lang);
    } catch(e) {}

    // 9. Dispatch custom event for child modules
    window.dispatchEvent(new CustomEvent('portfolio:languagechange', { detail: { lang } }));
  }

  // Theme management
  function setTheme(value) {
    const dark = value === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    const d = getDict(root.lang);
    const themeAria = d[dark ? 'themeLight' : 'themeDark'] || 'Toggle theme';
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.setAttribute('aria-label', themeAria);
    });
    document.querySelectorAll('.theme-toggle-label').forEach(lbl => {
      const lang = root.lang;
      lbl.textContent = dark 
        ? (lang === 'ar' ? 'المظهر الفاتح' : (lang === 'fr' ? 'Mode clair' : 'Light mode'))
        : (lang === 'ar' ? 'المظهر الداكن' : (lang === 'fr' ? 'Mode sombre' : 'Dark mode'));
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = dark ? '#060B12' : '#08101E';
    try {
      localStorage.setItem('portfolio-theme-v2', dark ? 'dark' : 'light');
    } catch(e) {}
    window.dispatchEvent(new CustomEvent('portfolio:themechange', { detail: { theme: dark ? 'dark' : 'light' } }));
  }

  // Language change event listeners for all dropdowns
  document.querySelectorAll('.language-select, #language, #mobile-language').forEach(sel => {
    sel.addEventListener('change', e => {
      setLanguage(e.target.value);
    });
  });

  // Theme toggle listeners for desktop and mobile buttons
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  });

  // Mobile menu drawer
  if (menuButton && menu) {
    menuButton.addEventListener('click', e => {
      e.stopPropagation();
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(open));
      const d = getDict(root.lang);
      menuButton.setAttribute('aria-label', d[open ? 'menuClose' : 'menuOpen'] || (open ? 'Close' : 'Open'));
      menu.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    });

    // Close menu when tapping any navigation link
    menu.addEventListener('click', event => {
      if (event.target.closest('a')) {
        menuButton.setAttribute('aria-expanded', 'false');
        const d = getDict(root.lang);
        menuButton.setAttribute('aria-label', d.menuOpen || 'Open navigation');
        menu.classList.remove('is-open');
        document.body.classList.remove('menu-open');
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', event => {
      if (menu.classList.contains('is-open') && !menu.contains(event.target) && !menuButton.contains(event.target)) {
        menuButton.setAttribute('aria-expanded', 'false');
        menu.classList.remove('is-open');
        document.body.classList.remove('menu-open');
      }
    });
  }

  // Project portals & modal dialog
  if (projectDialog && projectDialogContent) {
    projectPortals.forEach(portal => {
      portal.addEventListener('click', () => {
        portal.classList.add('is-open');
        portal.disabled = true;
        window.setTimeout(() => {
          const source = document.querySelector(`[data-project-source="${portal.dataset.project}"] .project-info`);
          if (source) {
            projectDialogContent.innerHTML = source.innerHTML;
            const heading = projectDialogContent.querySelector('h3');
            if (heading) heading.id = 'project-dialog-heading';
          }
          projectDialog.showModal();
        }, reducedDoorMotion ? 0 : 420);
      });
    });

    // Direct modal triggers (e.g. from Stages section cards)
    document.querySelectorAll('[data-project]:not(.project-portal)').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const source = document.querySelector(`[data-project-source="${trigger.dataset.project}"] .project-info`);
        if (source) {
          projectDialogContent.innerHTML = source.innerHTML;
          const heading = projectDialogContent.querySelector('h3');
          if (heading) heading.id = 'project-dialog-heading';
          projectDialog.showModal();
        }
      });
    });

    const closeBtn = document.querySelector('.dialog-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => projectDialog.close());
    }

    projectDialog.addEventListener('click', event => {
      if (event.target === projectDialog) projectDialog.close();
    });

    projectDialog.addEventListener('close', () => {
      projectPortals.forEach(portal => {
        portal.classList.remove('is-open');
        portal.disabled = false;
      });
    });
  }

  // Initialize Language & Theme
  let lang = 'fr';
  let themeValue = 'dark';
  try {
    lang = localStorage.getItem('portfolio-language') || lang;
    themeValue = localStorage.getItem('portfolio-theme-v2') || 'dark';
  } catch(e) {}

  setLanguage(lang);
  setTheme(themeValue);
})();
