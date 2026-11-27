/**
 * ============================================================================
 * ZENPALOMA — LÓGICA INTERACTIVA DE INTERFAZ
 * ============================================================================
 * - Selector de tema oscuro / claro con persistencia en localStorage y theme-color
 * - Gestión de enlaces configurables (js/config.js) sin enlaces rotos
 * - Menú responsive móvil con cierre automático al pulsar fuera o con Escape
 * - Modal de acceso privado accesible (trampa de foco, retorno de foco y bloqueo)
 * - Animaciones de aparición progresiva mediante IntersectionObserver
 */

(function () {
  'use strict';

  const PENDING_VALUE = 'PENDIENTE_DE_CONFIGURAR';
  const THEME_STORAGE_KEY = 'zenpaloma_theme';
  const THEME_COLORS = { dark: '#070c0b', light: '#f6f4ee' };
  // Hash SHA-256 de la clave inicial (evita exponer la contraseña en texto plano en el código cliente).
  // AVISO: Al tratarse de un frontend estático sin backend, esto sigue siendo una simulación visual.
  const ACCESS_DIGEST_HEX = '40faeee48c1de338da62a27ae110187ed2774b664d6848a5458ac63b0dd48f08';

  const config = window.ZENPALOMA_CONFIG || {};

  /* ------------------------------------------------------------------------
     1. TEMA OSCURO / CLARO
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeUI(theme) {
    const validTheme = theme === 'light' ? 'light' : 'dark';
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', THEME_COLORS[validTheme]);
    }
    if (themeToggleBtn) {
      const label =
        validTheme === 'dark'
          ? 'Cambiar a modo claro'
          : 'Cambiar a modo oscuro';
      themeToggleBtn.setAttribute('aria-label', label);
      themeToggleBtn.setAttribute('title', label);
    }
  }

  function applyTheme(theme) {
    const validTheme = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', validTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, validTheme);
    } catch (_) {
      // Ignorar si el almacenamiento está bloqueado por privacidad del navegador
    }
    syncThemeUI(validTheme);
  }

  syncThemeUI(root.getAttribute('data-theme'));

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      const current = root.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ------------------------------------------------------------------------
     2. MENÚ MÓVIL Y CABECERA STICKY
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');

  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 16);
  }

  function closeMobileMenu() {
    if (!mainNav || !mobileMenuBtn) return;
    mainNav.classList.remove('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener('click', function () {
      const isOpen = mainNav.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.addEventListener('click', function (event) {
      if (event.target.closest('a, button') && window.innerWidth <= 960) {
        closeMobileMenu();
      }
    });

    document.addEventListener('click', function (event) {
      if (
        mainNav.classList.contains('is-open') &&
        header &&
        !header.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. TOAST INFORMATIVO Y ENLACES CONFIGURABLES
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 3600);
  }

  function isConfiguredUrl(value) {
    return (
      typeof value === 'string' &&
      value.trim() !== '' &&
      value.trim() !== PENDING_VALUE
    );
  }

  function bindConfigurableLinks() {
    const elements = document.querySelectorAll('[data-config-key]');
    elements.forEach(function (el) {
      const key = el.getAttribute('data-config-key');
      const label = el.getAttribute('data-service-label') || key;
      const url = config[key];

      if (isConfiguredUrl(url)) {
        el.classList.remove('is-pending');
        el.removeAttribute('aria-disabled');
        if (el.tagName === 'A') {
          el.setAttribute('href', url);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        } else {
          el.addEventListener('click', function () {
            window.open(url, '_blank', 'noopener,noreferrer');
          });
        }
      } else {
        el.classList.add('is-pending');
        el.setAttribute('aria-disabled', 'true');
        if (el.tagName === 'A') {
          el.removeAttribute('href');
          el.setAttribute('role', 'button');
          el.setAttribute('tabindex', '0');
          el.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              el.click();
            }
          });
        }
        el.addEventListener('click', function (event) {
          event.preventDefault();
          showToast(
            label + ': enlace pendiente de configurar en js/config.js (' + key + ').'
          );
        });
      }
    });
  }

  bindConfigurableLinks();

  /* ------------------------------------------------------------------------
     4. MODAL DE ACCESO PRIVADO (SIMULACIÓN VISUAL EN CLIENTE)
     ------------------------------------------------------------------------ */
  const openPrivateBtn = document.getElementById('open-private-modal');
  const modalBackdrop = document.getElementById('private-modal-backdrop');
  const closeModalBtn = document.getElementById('close-private-modal');
  const authForm = document.getElementById('private-auth-form');
  const passwordInput = document.getElementById('private-password');
  const togglePassBtn = document.getElementById('toggle-password-visibility');
  const authError = document.getElementById('private-auth-error');
  const privateZone = document.getElementById('private-zone');
  const lockPrivateBtn = document.getElementById('lock-private-zone');
  const modalSubtitle = document.getElementById('private-modal-subtitle');

  let lastFocusedElement = null;

  function getModalFocusableElements() {
    if (!modalBackdrop) return [];
    const selector =
      'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
    return Array.prototype.slice.call(
      modalBackdrop.querySelectorAll(selector)
    ).filter(function (el) {
      return el.offsetParent !== null;
    });
  }

  function openModal() {
    if (!modalBackdrop) return;
    lastFocusedElement = document.activeElement;
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    setTimeout(function () {
      if (passwordInput && authForm && authForm.style.display !== 'none') {
        passwordInput.focus();
      } else if (closeModalBtn) {
        closeModalBtn.focus();
      }
    }, 60);
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (authError) authError.classList.remove('is-visible');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  if (openPrivateBtn) {
    openPrivateBtn.addEventListener('click', openModal);
  }
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', function (event) {
      if (event.target === modalBackdrop) {
        closeModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (modalBackdrop && modalBackdrop.classList.contains('is-open')) {
        closeModal();
      } else if (mainNav && mainNav.classList.contains('is-open')) {
        closeMobileMenu();
      }
      return;
    }

    if (
      event.key === 'Tab' &&
      modalBackdrop &&
      modalBackdrop.classList.contains('is-open')
    ) {
      const focusable = getModalFocusableElements();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  if (togglePassBtn && passwordInput) {
    togglePassBtn.addEventListener('click', function () {
      const showing = passwordInput.type === 'text';
      passwordInput.type = showing ? 'password' : 'text';
      togglePassBtn.setAttribute('aria-pressed', String(!showing));
      togglePassBtn.setAttribute(
        'aria-label',
        showing ? 'Mostrar contraseña' : 'Ocultar contraseña'
      );
    });
  }

  // SHA-256 compacto en JS puro sobre Uint8Array UTF-8 (funciona en file:// y https://)
  function sha256Hex(bytes) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const maxWord = Math.pow(2, 32);
    let result = '';
    const words = [];
    const bitLength = bytes.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};

    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
    padded.set(bytes);
    padded[bytes.length] = 0x80;

    for (let i = 0; i < padded.length; i++) {
      words[i >> 2] |= padded[i] << (((3 - i) % 4) * 8);
    }
    words[words.length - 2] = (bitLength / maxWord) | 0;
    words[words.length - 1] = bitLength >>> 0;

    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash.pop();
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }

    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code < 0x80) bytes.push(code);
      else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else {
        bytes.push(
          0xe0 | (code >> 12),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
      }
    }
    return new Uint8Array(bytes);
  }

  if (authForm && passwordInput) {
    authForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const entered = passwordInput.value;
      const digest = sha256Hex(encodeUtf8(entered));

      if (digest === ACCESS_DIGEST_HEX) {
        if (authError) authError.classList.remove('is-visible');
        authForm.style.display = 'none';
        if (privateZone) privateZone.classList.add('is-visible');
        if (modalSubtitle) {
          modalSubtitle.textContent =
            'Sesión visual desbloqueada. Selecciona el servicio al que deseas acceder:';
        }
        passwordInput.value = '';
        passwordInput.type = 'password';
        if (togglePassBtn) togglePassBtn.setAttribute('aria-pressed', 'false');
      } else {
        if (authError) authError.classList.add('is-visible');
        passwordInput.focus();
        passwordInput.select();
      }
    });
  }

  if (lockPrivateBtn && authForm && privateZone) {
    lockPrivateBtn.addEventListener('click', function () {
      privateZone.classList.remove('is-visible');
      authForm.style.display = '';
      if (modalSubtitle) {
        modalSubtitle.textContent =
          'Introduce la contraseña para mostrar los accesos internos.';
      }
      if (passwordInput) passwordInput.focus();
    });
  }

  /* ------------------------------------------------------------------------
     5. ANIMACIONES AL DESPLAZARSE (SCROLL REVEAL)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-revealed');
    });
  }
})();
