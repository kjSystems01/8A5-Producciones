(() => {
  'use strict';

  document.documentElement.classList.add('js');

  if (!document.querySelector('.skip-link')) {
    const skipLink = document.createElement('a');
    skipLink.className = 'skip-link';
    skipLink.href = '#main-content';
    skipLink.textContent = 'Saltar al contenido';
    document.body.prepend(skipLink);
  }

  const main = document.querySelector('main');
  if (main && !main.id) {
    main.id = 'main-content';
    main.tabIndex = -1;
  }

  let installPrompt;
  const installButton = document.querySelector('#install-app');

  window.addEventListener('beforeinstallprompt', (event) => {
    if (!installButton) return;
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });

  installButton?.addEventListener('click', async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    installPrompt = null;
    installButton.hidden = true;
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (installButton) installButton.hidden = true;
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js')
      .catch((error) => console.error('No se pudo activar el modo sin conexión:', error));
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const backToTop = document.querySelector('#back-to-top');
  const contactForm = document.querySelector('#contact-form');
  const formStatus = document.querySelector('#form-status');
  if (contactForm) contactForm.noValidate = true;
  const year = document.querySelector('#current-year');
  const modal = document.querySelector('#project-modal');
  const modalImage = document.querySelector('#modal-image');
  const modalTitle = document.querySelector('#modal-title');
  const modalCategory = document.querySelector('#modal-category');
  const modalDescription = document.querySelector('#modal-description');
  const hero = document.querySelector('.hero');
  const processLine = document.querySelector('.process-line');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const scrollProgress = document.createElement('div');
  scrollProgress.className = 'scroll-progress';
  scrollProgress.setAttribute('aria-hidden', 'true');
  document.body.append(scrollProgress);

  document.querySelectorAll('.service-card, .detail-card, .process-preview-step, .portfolio-item').forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${Math.min(index % 6, 5) * 70}ms`);
  });

  if (finePointer && !prefersReducedMotion) {
    document.querySelectorAll('.service-card, .detail-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        card.style.setProperty('--tilt-x', `${(y * -3).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 3).toFixed(2)}deg`);
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--tilt-x');
        card.style.removeProperty('--tilt-y');
      });
    });
  }

  const projects = [
    {
      image: 'assets/images/proyecto-01.jpg',
      title: 'El sabor de la imagen',
      category: '01 / CONTENIDO GASTRONÓMICO',
      description: 'Una pieza gastronómica enfocada en la textura, el color y la presentación de los alimentos.'
    },
    {
      image: 'assets/images/proyecto-02.jpg',
      title: 'Espacios que cuentan',
      category: '02 / FOTOGRAFÍA DE INTERIORES',
      description: 'Una mirada fotográfica a un interior que comunica a través de la luz, la arquitectura y los detalles.'
    },
    {
      image: 'assets/images/proyecto-03.jpg',
      title: 'Historias para compartir',
      category: '03 / PRODUCCIÓN GASTRONÓMICA',
      description: 'Una propuesta gastronómica con iluminación cinematográfica y atención al detalle.'
    },
    {
      image: 'assets/images/proyecto-04.jpg',
      title: 'Presencia en movimiento',
      category: '04 / FOTOGRAFÍA COMERCIAL',
      description: 'Una pieza visual centrada en la presencia, el carácter y la fuerza de un vehículo en exteriores.'
    }
  ];

  document.querySelectorAll('[data-project]').forEach((projectButton) => {
    const project = projects[Number(projectButton.dataset.project)];
    if (!project) return;
    const image = projectButton.querySelector('img');
    const title = projectButton.querySelector('.portfolio-meta strong');
    const category = projectButton.querySelector('.portfolio-meta small');
    if (image) {
      image.src = project.image;
      image.alt = project.title;
    }
    if (title) title.textContent = project.title;
    if (category) category.textContent = project.category.replace(/^\d+\s*\/\s*/, '');
  });

  document.querySelectorAll('img[src^="assets/images/proyecto-"]').forEach((image) => {
    if (image.id === 'modal-image' || image.parentElement?.tagName === 'PICTURE') return;
    const source = document.createElement('source');
    source.type = 'image/webp';
    source.srcset = image.getAttribute('src').replace(/\.jpe?g$/i, '.webp');
    const picture = document.createElement('picture');
    image.before(picture);
    picture.append(source, image);
  });

  document.querySelectorAll('.portfolio-grid').forEach((grid) => {
    const items = [...grid.querySelectorAll('.portfolio-item')];
    if (!items.length) return;

    const categoryFor = (item) => {
      const label = item.querySelector('.portfolio-meta small')?.textContent || '';
      if (/gastron/i.test(label)) return 'Gastronomía';
      if (/interior/i.test(label)) return 'Interiores';
      return 'Comercial';
    };
    const categories = [...new Set(items.map(categoryFor))];
    const filters = document.createElement('div');
    filters.className = 'portfolio-filters';
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'Filtrar proyectos');

    [['Todos', 'all'], ...categories.map((category) => [category, category])].forEach(([label, value], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'filter-button';
      button.textContent = label;
      button.dataset.filter = value;
      button.setAttribute('aria-pressed', String(index === 0));
      filters.append(button);
    });

    filters.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      filters.querySelectorAll('[data-filter]').forEach((filter) => {
        filter.setAttribute('aria-pressed', String(filter === button));
      });
      items.forEach((item) => {
        const shouldHide = button.dataset.filter !== 'all' && categoryFor(item) !== button.dataset.filter;
        item.hidden = shouldHide;
        if (!shouldHide) {
          item.classList.remove('filter-enter');
          requestAnimationFrame(() => item.classList.add('filter-enter'));
        }
      });
    });
    grid.before(filters);
  });

  const closeMenu = () => {
    if (!menuToggle || !navLinks) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
    navLinks.classList.remove('open');
  };

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
    navLinks?.classList.toggle('open', !isOpen);
  });

  navLinks?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeMenu();
    if (modal?.open) {
      event.preventDefault();
      closeProject();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (navLinks?.classList.contains('open') && !navLinks.contains(event.target) && !menuToggle?.contains(event.target)) closeMenu();
  });

  const updateScrollState = () => {
    const scrollPosition = window.scrollY;
    header?.classList.toggle('scrolled', scrollPosition > 24);
    backToTop?.classList.toggle('visible', scrollPosition > 500);
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? Math.min(scrollPosition / scrollableHeight, 1) : 0;
    scrollProgress.style.transform = `scaleX(${progress})`;
  };
  let scrollUpdatePending = false;
  window.addEventListener('scroll', () => {
    if (scrollUpdatePending) return;
    scrollUpdatePending = true;
    window.requestAnimationFrame(() => {
      scrollUpdatePending = false;
      updateScrollState();
    });
  }, { passive: true });
  updateScrollState();

  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add('visible'));
  }

  if (hero && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const bounds = hero.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 100;
      const y = ((event.clientY - bounds.top) / bounds.height) * 100;
      hero.style.setProperty('--pointer-x', `${x}%`);
      hero.style.setProperty('--pointer-y', `${y}%`);
      hero.querySelector('.hero-image')?.style.setProperty('transform', `scale(1.06) translate(${(x - 50) / -180}%, ${(y - 50) / -180}%)`);
    });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--pointer-x', '50%');
      hero.style.setProperty('--pointer-y', '50%');
      const image = hero.querySelector('.hero-image');
      if (image) image.style.removeProperty('transform');
    });
  }

  if (processLine && 'IntersectionObserver' in window) {
    const processObserver = new IntersectionObserver((entries, observer) => {
      if (!entries[0].isIntersecting) return;
      processLine.classList.add('is-active');
      observer.disconnect();
    }, { threshold: 0.35 });
    processObserver.observe(processLine);
  }

  const sections = [...document.querySelectorAll('main section[id]')];
  const sectionLinks = [...document.querySelectorAll('.nav-links a')];
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  sectionLinks.forEach((link) => {
    const linkPage = link.getAttribute('href')?.split('#')[0];
    if (linkPage && linkPage === currentPage) link.classList.add('active');
  });

  const openProject = (index) => {
    const project = projects[index];
    if (!project || !modal || !modalImage || !modalTitle || !modalCategory || !modalDescription) return;
    modalImage.src = project.image;
    modalImage.alt = project.title;
    modalTitle.textContent = project.title;
    modalCategory.textContent = project.category;
    modalDescription.textContent = project.description;
    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
    document.body.classList.add('modal-open');
  };

  const closeProject = () => {
    if (!modal) return;
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
    document.body.classList.remove('modal-open');
  };

  document.querySelectorAll('[data-project]').forEach((projectButton) => {
    projectButton.addEventListener('click', () => openProject(Number(projectButton.dataset.project)));
  });
  document.querySelector('.modal-close')?.addEventListener('click', closeProject);
  modal?.addEventListener('click', (event) => {
    if (event.target === modal) closeProject();
  });
  modal?.addEventListener('close', () => document.body.classList.remove('modal-open'));
  document.querySelector('[data-modal-contact]')?.addEventListener('click', closeProject);

  document.querySelectorAll('.social-disabled').forEach((element) => element.remove());

  const validateField = (field) => {
    const wrapper = field.closest('.field');
    let nativeMessage = '';
    if (field.validity.valueMissing) {
      nativeMessage = field.tagName === 'SELECT'
        ? 'Selecciona una opción.'
        : 'Completa este campo.';
    } else if (field.validity.typeMismatch) {
      nativeMessage = 'Introduce un correo electrónico válido.';
    } else if (field.validity.tooShort) {
      nativeMessage = `Introduce al menos ${field.minLength} caracteres.`;
    } else if (field.validity.rangeUnderflow || field.validity.rangeOverflow) {
      nativeMessage = 'El valor indicado está fuera del rango permitido.';
    }
    field.setCustomValidity(nativeMessage);
    const valid = field.checkValidity();
    wrapper?.classList.toggle('invalid', !valid);
    field.setAttribute('aria-invalid', String(!valid));
    const error = wrapper?.querySelector('.field-error');
    if (error) {
      if (!error.id) error.id = `${field.id}-error`;
      field.setAttribute('aria-describedby', error.id);
    }
    return valid;
  };

  contactForm?.querySelectorAll('input, select, textarea').forEach((field) => {
    if (field.type === 'hidden' || field.name === 'bot-field') return;
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.closest('.field')?.classList.contains('invalid')) validateField(field);
    });
  });

  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = [...contactForm.querySelectorAll('input, select, textarea')];
    const isValid = fields.map(validateField).every(Boolean);
    if (!isValid) {
      if (formStatus) formStatus.textContent = 'Revisa los campos marcados para continuar.';
      fields.find((field) => !field.checkValidity())?.focus();
      return;
    }
    const formData = new FormData(contactForm);
    formData.set('form-name', contactForm.getAttribute('name') || 'contacto');
    if (!formData.has('bot-field')) formData.set('bot-field', '');
    const submitButton = contactForm.querySelector('[type="submit"]');
    const originalButtonText = submitButton?.textContent;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Enviando...';
    }
    if (formStatus) formStatus.textContent = 'Enviando tu mensaje...';

    if (['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)) {
      if (formStatus) formStatus.textContent = 'Live Server no procesa formularios. Escríbenos a 8a5producciones4k@gmail.com o publica el sitio en Netlify.';
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
      return;
    }

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(formData).toString()
    }).then((response) => {
      if (!response.ok) throw new Error('Form submission failed');
      contactForm.reset();
      contactForm.querySelectorAll('.field').forEach((field) => field.classList.remove('invalid'));
      contactForm.querySelectorAll('[aria-invalid]').forEach((field) => field.removeAttribute('aria-invalid'));
      if (formStatus) formStatus.textContent = 'Mensaje enviado. Gracias por escribirnos.';
    }).catch(() => {
      if (formStatus) formStatus.textContent = 'No se pudo enviar ahora. Escríbenos a 8a5producciones4k@gmail.com.';
    }).finally(() => {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
    });
  });

  const requestedService = new URLSearchParams(window.location.search).get('servicio');
  const serviceSelect = contactForm?.querySelector('#project-type');
  if (serviceSelect && ![...serviceSelect.options].some((item) => /fotograf[ií]a comercial/i.test(item.textContent))) {
    serviceSelect.add(new Option('Fotografía comercial', 'Fotografía comercial'));
  }
  if (requestedService && serviceSelect) {
    let option = [...serviceSelect.options].find((item) => item.value.toLowerCase() === requestedService.toLowerCase());
    if (option) serviceSelect.value = option.value;
  }

  const quoteForm = document.querySelector('#quote-form');
  const quoteReviewButton = document.querySelector('#quote-review-button');
  const quoteSubmitButton = document.querySelector('#quote-submit-button');
  const quoteReview = document.querySelector('#quote-review');
  const quoteReviewList = document.querySelector('#quote-review-list');
  const quoteStatus = document.querySelector('#quote-status');

  const validateFormFields = (form) => {
    const fields = [...form.querySelectorAll('input, select, textarea')];
    const isValid = fields.map(validateField).every(Boolean);
    if (!isValid) fields.find((field) => !field.checkValidity())?.focus();
    return isValid;
  };

  if (quoteForm) {
    quoteForm.querySelectorAll('input, select, textarea').forEach((field) => {
      if (field.type === 'hidden' || field.name === 'bot-field') return;
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.closest('.field')?.classList.contains('invalid')) validateField(field);
        quoteReview.hidden = true;
        quoteSubmitButton.hidden = true;
        quoteReviewButton.hidden = false;
      });
    });

    quoteReviewButton?.addEventListener('click', () => {
      if (!validateFormFields(quoteForm)) {
        if (quoteStatus) quoteStatus.textContent = 'Revisa los campos marcados antes de continuar.';
        return;
      }
      const data = new FormData(quoteForm);
      const entries = [
        ['Nombre', data.get('name')],
        ['Email', data.get('email')],
        ['Teléfono', data.get('phone') || 'No indicado'],
        ['Servicio', data.get('project-type')],
        ['Entregables', data.get('deliverables')],
        ['Alcance', data.get('project-scope') || 'No indicado'],
        ['Fecha estimada', data.get('target-date') || 'No indicada'],
        ['Presupuesto orientativo', data.get('budget') || 'No indicado'],
        ['Referencias', data.get('references') || 'No indicadas'],
        ['Descripción', data.get('project-description')]
      ];
      quoteReviewList.innerHTML = entries.map(([label, value]) => `<div><dt>${label}</dt><dd>${String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])}</dd></div>`).join('');
      quoteReview.hidden = false;
      quoteSubmitButton.hidden = false;
      quoteReviewButton.hidden = true;
      if (quoteStatus) quoteStatus.textContent = 'Datos listos para enviar. Puedes confirmar o modificarlos.';
      quoteReview.focus?.();
    });

    quoteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!validateFormFields(quoteForm)) return;
      const data = new FormData(quoteForm);
      data.set('form-name', quoteForm.getAttribute('name') || 'solicitud-presupuesto');
      const uniquePart = globalThis.crypto?.randomUUID
        ? globalThis.crypto.randomUUID().slice(0, 8)
        : Date.now().toString(36);
      const requestId = `A5-${uniquePart.toUpperCase()}`;
      const requestIdField = quoteForm.querySelector('#quote-request-id');
      if (requestIdField) requestIdField.value = requestId;
      data.set('request-id', requestId);
      if (!data.has('bot-field')) data.set('bot-field', '');
      quoteSubmitButton.disabled = true;
      quoteSubmitButton.textContent = 'Enviando...';
      if (quoteStatus) quoteStatus.textContent = 'Enviando tu solicitud...';

      if (['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)) {
        if (quoteStatus) quoteStatus.textContent = 'Live Server no procesa formularios. Publica el sitio en Netlify para enviarlo.';
        quoteSubmitButton.disabled = false;
        quoteSubmitButton.textContent = 'Confirmar y enviar ↗';
        return;
      }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString()
      }).then((response) => {
        if (!response.ok) throw new Error('Quote submission failed');
        quoteForm.reset();
        quoteReview.hidden = true;
        quoteSubmitButton.hidden = true;
        quoteReviewButton.hidden = false;
        if (quoteStatus) quoteStatus.textContent = `Solicitud recibida. Referencia: ${requestId}. El equipo deberá confirmar la cotización.`;
      }).catch(() => {
        if (quoteStatus) quoteStatus.textContent = 'No se pudo enviar ahora. Escríbenos a 8a5producciones4k@gmail.com.';
      }).finally(() => {
        quoteSubmitButton.disabled = false;
        quoteSubmitButton.textContent = 'Confirmar y enviar ↗';
      });
    });
  }

  const meetingForm = document.querySelector('#meeting-form');
  const meetingStatus = document.querySelector('#meeting-status');
  const meetingDate = document.querySelector('#meeting-date');
  if (meetingDate) meetingDate.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const timezone = document.querySelector('#meeting-timezone');
  if (timezone && !timezone.value) {
    try { timezone.value = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
  }

  if (meetingForm) {
    meetingForm.querySelectorAll('input, textarea').forEach((field) => {
      if (field.type === 'hidden' || field.name === 'bot-field') return;
      field.addEventListener('blur', () => validateField(field));
    });
    meetingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!validateFormFields(meetingForm)) {
        if (meetingStatus) meetingStatus.textContent = 'Revisa los campos marcados antes de continuar.';
        return;
      }
      const submitButton = meetingForm.querySelector('[type="submit"]');
      submitButton.disabled = true;
      submitButton.textContent = 'Enviando...';
      if (meetingStatus) meetingStatus.textContent = 'Enviando la solicitud...';
      const data = new FormData(meetingForm);
      data.set('form-name', meetingForm.getAttribute('name') || 'solicitud-reunion');
      if (!data.has('bot-field')) data.set('bot-field', '');

      if (['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)) {
        if (meetingStatus) meetingStatus.textContent = 'Live Server no procesa formularios. Publica el sitio en Netlify para enviarlo.';
        submitButton.disabled = false;
        submitButton.textContent = 'Solicitar reunión ↗';
      } else {
        fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(data).toString()
        }).then((response) => {
          if (!response.ok) throw new Error('Meeting submission failed');
          meetingForm.reset();
          if (meetingStatus) meetingStatus.textContent = 'Solicitud enviada. La reunión no está confirmada hasta que el equipo responda.';
        }).catch(() => {
          if (meetingStatus) meetingStatus.textContent = 'No se pudo enviar ahora. Escríbenos a 8a5producciones4k@gmail.com.';
        }).finally(() => {
          submitButton.disabled = false;
          submitButton.textContent = 'Solicitar reunión ↗';
        });
      }
    });
  }

  if (year) year.textContent = String(new Date().getFullYear());
})();
