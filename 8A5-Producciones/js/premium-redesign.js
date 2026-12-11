(() => {
  'use strict';

  const menuToggle = document.querySelector('.a5p-menu-toggle');
  const menu = document.querySelector('.a5p-menu');
  const modal = document.querySelector('#a5p-project-modal');
  const modalImage = document.querySelector('#a5p-modal-image');
  const modalTitle = document.querySelector('#a5p-modal-title');
  const modalCategory = document.querySelector('#a5p-modal-category');
  const modalDescription = document.querySelector('#a5p-modal-description');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    menuToggle.setAttribute('aria-label', open ? 'Abrir menú' : 'Cerrar menú');
    menu?.classList.toggle('is-open', !open);
  });

  menu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle?.setAttribute('aria-expanded', 'false');
      menuToggle?.setAttribute('aria-label', 'Abrir menú');
      menu.classList.remove('is-open');
    });
  });

  document.querySelectorAll('.a5p-section, .a5p-service-card, .a5p-project').forEach((element) => {
    element.classList.add('a5p-reveal');
  });

  if (reducedMotion || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.a5p-reveal').forEach((element) => element.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.a5p-reveal').forEach((element) => observer.observe(element));
  }

  document.querySelectorAll('.a5p-project').forEach((project) => {
    project.addEventListener('click', () => {
      if (!modal || !modalImage || !modalTitle || !modalCategory || !modalDescription) return;
      modalImage.src = project.dataset.image || '';
      modalImage.alt = project.dataset.title || '';
      modalTitle.textContent = project.dataset.title || '';
      modalCategory.textContent = project.dataset.category || '';
      modalDescription.textContent = project.dataset.description || '';
      if (typeof modal.showModal === 'function') modal.showModal();
      else modal.setAttribute('open', '');
    });
  });

  document.querySelector('.a5p-modal-close')?.addEventListener('click', () => {
    if (!modal) return;
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  });

  modal?.addEventListener('click', (event) => {
    if (event.target === modal) {
      if (typeof modal.close === 'function') modal.close();
      else modal.removeAttribute('open');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu?.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      menuToggle?.setAttribute('aria-expanded', 'false');
      menuToggle?.setAttribute('aria-label', 'Abrir menú');
    }
  });
})();
