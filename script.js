// ==== TRADUCCIONES COMPARTIDAS ====
// lang.js avisa con el evento 'translations:applied' cada vez que aplica un idioma.
let cachedTranslations = null;

const getTranslations = async () => {
  if (cachedTranslations) return cachedTranslations;
  const lang = localStorage.getItem('lang') || 'es';
  try {
    const response = await fetch(`./lang_${lang}.json`);
    cachedTranslations = await response.json();
  } catch (error) {
    cachedTranslations = {};
  }
  return cachedTranslations;
};

document.addEventListener('translations:applied', (e) => {
  cachedTranslations = e.detail.translations;
  updateThemeToggleLabel();
});


// ==== TEMA CLARO / OSCURO ====
const themeToggle = document.getElementById('theme-toggle');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

const getTheme = () => document.documentElement.getAttribute('data-theme') || 'dark';

function updateThemeToggleLabel() {
  if (!themeToggle) return;
  const isDark = getTheme() === 'dark';
  const key = isDark ? themeToggle.dataset.labelLight : themeToggle.dataset.labelDark;
  const fallback = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
  const label = (cachedTranslations && cachedTranslations[key]) || fallback;
  themeToggle.setAttribute('aria-label', label);
  themeToggle.setAttribute('title', label);
}

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeColorMeta) themeColorMeta.setAttribute('content', theme === 'dark' ? '#0A0E13' : '#F7F9FA');
  try { localStorage.setItem('theme', theme); } catch (e) { /* almacenamiento no disponible */ }
  updateThemeToggleLabel();
};

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  });
  updateThemeToggleLabel();
}


// ==== NAVEGACIÓN ====
const navToggle = document.getElementById('toggle-nav');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-links a');

const closeMenu = () => {
  if (!navMenu || !navToggle) return;
  navMenu.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
};

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Cerrar el menú móvil al elegir una sección
  navMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

  // Cerrar con Escape y devolver el foco al botón
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      closeMenu();
      navToggle.focus();
    }
  });

  // Al pasar a escritorio, el menú desplegable deja de tener sentido
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1120) closeMenu();
  });
}

// Resaltar en el menú la sección visible
const trackedSections = [...navLinks]
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && trackedSections.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navLinks.forEach(link => {
        const isActive = link.getAttribute('href') === id;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  trackedSections.forEach(section => sectionObserver.observe(section));
}


// ==== APARICIÓN SUAVE AL HACER SCROLL ====
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}


// ==== MODAL DE PROYECTOS ====
const modal = document.getElementById('projectModal');
const modalImg = document.getElementById('modal-img');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-description');
const modalLinks = document.getElementById('modal-links');
const modalClose = document.querySelector('.modal-close');
let lastFocusedElement = null;

const openModal = async (card) => {
  const translations = await getTranslations();

  // Título y texto alternativo se toman de la tarjeta, que ya está traducida
  const cardImg = card.querySelector('img');
  const cardTitle = card.querySelector('h3');
  const descKey = card.dataset.projectDesc;
  const linksData = JSON.parse(card.dataset.projectLinks || '[]');

  modalImg.src = cardImg ? cardImg.getAttribute('src') : '';
  modalImg.alt = cardImg ? cardImg.alt : '';
  modalImg.classList.toggle('img-on-light', !!(cardImg && cardImg.classList.contains('img-on-light')));
  modalTitle.textContent = cardTitle ? cardTitle.textContent : '';
  modalDesc.innerHTML = translations[descKey] || '';

  modalLinks.innerHTML = '';
  linksData.forEach(link => {
    const a = document.createElement('a');
    a.href = link.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = translations[link.label] || link.label;
    modalLinks.appendChild(a);
  });

  lastFocusedElement = document.activeElement;
  modal.hidden = false;
  requestAnimationFrame(() => {
    modal.classList.add('active');
    // El modal usa visibility: hidden hasta tener .active; mover el foco después
    if (modalClose) modalClose.focus();
  });
  document.body.style.overflow = 'hidden';
};

const closeModal = () => {
  modal.classList.remove('active');
  document.body.style.overflow = '';
  setTimeout(() => { modal.hidden = true; }, 300);
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
  lastFocusedElement = null;
};

document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('click', () => openModal(card));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(card);
    }
  });
});

if (modal) {
  if (modalClose) modalClose.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Mantener el foco dentro del modal mientras está abierto
  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = modal.querySelectorAll('button, a[href]');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
}


// ==== FOOTER DINÁMICO ====
const yearSpan = document.getElementById('current-year');
if (yearSpan) yearSpan.textContent = new Date().getFullYear();


// ==== FORMULARIO DE CONTACTO (GOOGLE APPS SCRIPT) ====
// URL de la aplicación web publicada desde apps-script/Code.gs (termina en /exec)
const CONTACT_ENDPOINT = "https://script.google.com/macros/s/AKfycbzIHpqAbemeuFu4NtB9ObQjnqulx7aqL7KVEJROk3Awk-h0QqkihGr3DHi9FOCN6lwUKQ/exec";

// Errores que devuelve el script y su mensaje traducido
const SERVER_ERROR_KEYS = {
  missing_fields: 'form_error_required',
  invalid_email: 'form_error_email',
};
const form = document.getElementById('formContacto');
const statusMessage = document.getElementById('statusMessage');

const showStatus = (text, type) => {
  if (!statusMessage) return;
  statusMessage.innerHTML = '';
  if (!text) return;
  const p = document.createElement('p');
  p.className = `form-status form-status-${type}`;
  p.textContent = text;
  statusMessage.appendChild(p);
};

if (form) {
  const fields = ['nombre', 'email', 'mensaje']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  // Quitar la marca de error en cuanto el usuario corrige el campo
  fields.forEach(field => {
    field.addEventListener('input', () => field.removeAttribute('aria-invalid'));
  });

  // Devuelve la clave de traducción del primer error, o null si todo es válido
  const validateForm = () => {
    let errorKey = null;
    let firstInvalid = null;
    fields.forEach(field => {
      const value = field.value.trim();
      let invalid = false;
      if (!value) {
        invalid = true;
        errorKey = errorKey || 'form_error_required';
      } else if (field.type === 'email' && field.validity.typeMismatch) {
        invalid = true;
        errorKey = errorKey || 'form_error_email';
      }
      if (invalid) {
        field.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || field;
      } else {
        field.removeAttribute('aria-invalid');
      }
    });
    if (firstInvalid) firstInvalid.focus();
    return errorKey;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const translations = await getTranslations();

    const validationError = validateForm();
    if (validationError) {
      showStatus(translations[validationError] || '', 'error');
      return;
    }

    const submitButton = form.querySelector('input[type="submit"]');
    if (submitButton) {
      submitButton.value = translations["form_sending"] || '...';
      submitButton.disabled = true;
    }
    showStatus('', 'success');

    try {
      // Petición "simple" (sin cabeceras propias) para que el navegador no exija preflight CORS
      const body = new URLSearchParams({
        nombre: form.nombre.value.trim(),
        email: form.email.value.trim(),
        mensaje: form.mensaje.value.trim(),
        idioma: document.documentElement.lang || 'es',
      });
      const response = await fetch(CONTACT_ENDPOINT, { method: 'POST', body });
      const result = await response.json().catch(() => ({ ok: false }));

      if (!response.ok || !result.ok) {
        const error = new Error(result.error || 'send_failed');
        error.key = SERVER_ERROR_KEYS[result.error];
        throw error;
      }
      showStatus(translations["form_success"], 'success');
      form.reset();
    } catch (error) {
      showStatus(translations[error.key || "form_error"], 'error');
    } finally {
      if (submitButton) {
        submitButton.value = translations["form_submit_js"] || translations["form_submit"];
        submitButton.disabled = false;
      }
    }
  });
}
