
// ==== ANIMACIÓN NAVEGACIÓN ====
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('nav');
  const toggleBtn = document.getElementById('toggle-nav');
  const navList = document.querySelector('nav ul');
  const navLinks = document.querySelectorAll('nav ul li a');
  let isDesktop = window.innerWidth > 768;

  if (!nav || !toggleBtn || !navList) return;

  // Mostrar / ocultar menú en móviles con transición suave
  toggleBtn.addEventListener('click', () => {
    navList.classList.toggle('show');
    nav.classList.toggle('active');
    const isExpanded = nav.classList.contains('active');
    toggleBtn.setAttribute('aria-expanded', isExpanded);
  });

  // Interceptar navegación para no modificar el hash
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();

      const targetId = this.getAttribute('href').substring(1);
      const target = document.getElementById(targetId);

      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }

      // Cerrar menú móvil
      if (window.innerWidth <= 768) {
        navList.classList.remove('show');
        nav.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Escritorio: ocultar nav al bajar y mostrarlo al subir
  let lastScrollY = window.scrollY;
  const showNav = () => { nav.style.top = '0'; };
  const hideNav = () => {
    // No ocultar si el usuario está navegando con teclado dentro del menú
    if (nav.querySelector(':focus-visible')) return;
    nav.style.top = '-80px';
  };

  window.addEventListener('scroll', () => {
    if (!isDesktop) return;
    const currentY = window.scrollY;
    if (currentY < lastScrollY || currentY < 80) {
      showNav();
    } else if (currentY > lastScrollY) {
      hideNav();
    }
    lastScrollY = currentY;
  }, { passive: true });

  // Mostrar nav si el ratón se acerca al borde superior
  document.addEventListener('mousemove', (e) => {
    if (isDesktop && e.clientY <= 50) showNav();
  });

  // Mostrar nav siempre que reciba el foco (navegación con teclado)
  nav.addEventListener('focusin', showNav);

  // Detectar cambio de tamaño de pantalla
  window.addEventListener('resize', () => {
    isDesktop = window.innerWidth > 768;
    if (isDesktop) {
      navList.classList.remove('show');
      nav.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
    nav.style.top = '0';
  });

  // Indicador de sección activa con Intersection Observer
  const sections = document.querySelectorAll('section[id]');
  const observerOptions = { rootMargin: '-50% 0px -50% 0px' };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.style.backgroundColor = link.getAttribute('href') === `#${id}`
            ? 'var(--color-highlight-hover)'
            : '';
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => sectionObserver.observe(section));
});


// ==== CARRUSELES (Proyectos, Certificaciones y Habilidades) ====
document.querySelectorAll('.carousel-container').forEach(container => {
  const carousel = container.querySelector('.carousel');
  const nextBtn = container.querySelector('.carousel-btn.next');
  const prevBtn = container.querySelector('.carousel-btn.prev');

  if (carousel && nextBtn && prevBtn) {
    // Movimiento con botones (adaptable al tamaño de las tarjetas)
    const getScrollAmount = () => {
      const card = carousel.querySelector('.project-card');
      return card ? card.offsetWidth + 20 : 320; // 20px del gap
    };

    nextBtn.addEventListener('click', () => {
      carousel.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
    });

    prevBtn.addEventListener('click', () => {
      carousel.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
    });

    // Movimiento táctil / arrastre con ratón
    let isDown = false;
    let startX;
    let scrollLeft;
    let hasDragged = false;
    const DRAG_THRESHOLD = 5; // px: por debajo se considera un clic

    carousel.addEventListener('mousedown', (e) => {
      isDown = true;
      hasDragged = false;
      startX = e.pageX - carousel.offsetLeft;
      scrollLeft = carousel.scrollLeft;
    });

    // Si el usuario ha arrastrado, cancelar el clic para no abrir el modal
    carousel.addEventListener('click', (e) => {
      if (hasDragged) {
        e.stopPropagation();
        e.preventDefault();
        hasDragged = false;
      }
    }, true);

    carousel.addEventListener('mouseleave', () => isDown = false);
    carousel.addEventListener('mouseup', () => isDown = false);

    carousel.addEventListener('mousemove', (e) => {
      if(!isDown) return;
      e.preventDefault();
      const x = e.pageX - carousel.offsetLeft;
      if (Math.abs(x - startX) > DRAG_THRESHOLD) hasDragged = true;
      const walk = (x - startX) * 2;
      carousel.scrollLeft = scrollLeft - walk;
    });
  }
});

// === MODAL DE PROYECTOS ===
const modal = document.getElementById('projectModal');
const modalImg = document.getElementById('modal-img');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-description');
const modalLinks = document.getElementById('modal-links');
const modalClose = document.querySelector('.modal-close');

// Caché de traducciones
let cachedTranslations = null;
let lastFocusedElement = null;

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

// Limpiar caché cuando cambia el idioma
const clearTranslationsCache = () => { cachedTranslations = null; };

const openModal = async (card) => {
  const translations = await getTranslations();

  const imgSrc = card.dataset.projectImg;
  // Título y texto alternativo se toman de la tarjeta, que ya está traducida
  const cardImg = card.querySelector('img');
  const cardTitle = card.querySelector('h3');
  const imgAlt = cardImg ? cardImg.alt : '';
  const title = cardTitle ? cardTitle.textContent : card.dataset.projectTitle;
  const descKey = card.dataset.projectDesc;
  const linksData = JSON.parse(card.dataset.projectLinks || '[]');

  modalImg.src = imgSrc;
  modalImg.alt = imgAlt;
  modalTitle.textContent = title;
  modalDesc.innerHTML = translations[descKey] || '';

  // Renderizar enlaces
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
  // Devolver el foco a la tarjeta que abrió el modal
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
  lastFocusedElement = null;
};

// Event listeners para abrir modal (ratón y teclado)
document.querySelectorAll('#proyectos .project-card').forEach(card => {
  card.addEventListener('click', () => openModal(card));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(card);
    }
  });
});

// Mantener el foco dentro del modal mientras está abierto
if (modal) {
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
}

// Cerrar modal
if (modalClose) modalClose.addEventListener('click', closeModal);
if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

// Cerrar con Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal && !modal.hidden) closeModal();
});

// Invalidar caché de traducciones al cambiar idioma
document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', clearTranslationsCache);
});

// ==== FOOTER DINÁMICO ====
const yearSpan = document.getElementById('current-year');
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

// ==== MANEJO DEL FORMULARIO CON ASYNC/AWAIT (FETCH API) ====

const FORMSPREE_URL = "https://formspree.io/f/mdkwrlyw"; 
const form = document.getElementById('formContacto');
const statusMessage = document.getElementById('statusMessage');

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
            if (statusMessage) {
                statusMessage.innerHTML = `
                    <p style="color: #D32F2F; font-weight: bold; background-color: #ffcdd2; padding: 10px; border-radius: 8px;">
                        ${translations[validationError] || ''}
                    </p>
                `;
            }
            return;
        }

        const submitButton = form.querySelector('input[type="submit"]');
        if (submitButton) {
            submitButton.value = translations["form_sending"];
            submitButton.disabled = true;
        }
        if (statusMessage) statusMessage.innerHTML = '';

        const formData = new FormData(form);

        try {
            const response = await fetch(FORMSPREE_URL, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            });

            if (response.ok) {
                if (statusMessage) {
                    statusMessage.innerHTML = `
                        <p style="color: #4CAF50; font-weight: bold; background-color: #e8f5e9; padding: 10px; border-radius: 8px;">
                            ${translations["form_success"]}
                        </p>
                    `;
                }
                form.reset();
            } else {
                throw new Error('Error en el envío');
            }
        } catch (error) {
            if (statusMessage) {
                statusMessage.innerHTML = `
                    <p style="color: #D32F2F; font-weight: bold; background-color: #ffcdd2; padding: 10px; border-radius: 8px;">
                        ${translations["form_error"]}
                    </p>
                `;
            }
        } finally {
            if (submitButton) {
                submitButton.value = translations["form_submit_js"];
                submitButton.disabled = false;
            }
        }
    });
}
