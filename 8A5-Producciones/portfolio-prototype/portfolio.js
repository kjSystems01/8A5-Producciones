(() => {
  'use strict';

  const projects = [
    {
      category: 'Gastronomía',
      title: 'El sabor de la imagen',
      image: '../assets/images/proyecto-01.jpg',
      description: 'Una pieza gastronómica enfocada en la textura, el color y la presentación de los alimentos.'
    },
    {
      category: 'Interiores',
      title: 'Espacios que cuentan',
      image: '../assets/images/proyecto-02.jpg',
      description: 'Una mirada fotográfica a un interior que comunica a través de la luz, la arquitectura y los detalles.'
    },
    {
      category: 'Gastronomía',
      title: 'Historias para compartir',
      image: '../assets/images/proyecto-03.jpg',
      description: 'Una propuesta gastronómica con iluminación cinematográfica y atención al detalle.'
    },
    {
      category: 'Comercial',
      title: 'Presencia en movimiento',
      image: '../assets/images/proyecto-04.jpg',
      description: 'Una pieza visual centrada en la presencia, el carácter y la fuerza de un vehículo en exteriores.'
    }
  ];

  const grid = document.querySelector('#a5pp-grid');
  const cards = [...document.querySelectorAll('.a5pp-project')];
  const filters = [...document.querySelectorAll('.a5pp-filter')];
  const viewer = document.querySelector('#a5pp-viewer');
  const viewerImage = document.querySelector('#a5pp-viewer-image');
  const viewerTitle = document.querySelector('#a5pp-viewer-title');
  const viewerCategory = document.querySelector('#a5pp-viewer-category');
  const viewerDescription = document.querySelector('#a5pp-viewer-description');
  const viewerPosition = document.querySelector('#a5pp-position');
  let currentIndex = 0;

  const isVisibleCard = (card) => !card.hidden;

  const showProject = (index) => {
    if (!viewer || !projects[index]) return;
    currentIndex = index;
    const project = projects[index];
    viewerImage.src = project.image;
    viewerImage.alt = project.title;
    viewerTitle.textContent = project.title;
    viewerCategory.textContent = project.category;
    viewerDescription.textContent = project.description;
    viewerPosition.textContent = `${String(index + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
    if (typeof viewer.showModal === 'function') viewer.showModal();
    else viewer.setAttribute('open', '');
  };

  const closeProject = () => {
    if (!viewer) return;
    if (typeof viewer.close === 'function') viewer.close();
    else viewer.removeAttribute('open');
  };

  filters.forEach((filter) => {
    filter.addEventListener('click', () => {
      filters.forEach((item) => {
        const active = item === filter;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      cards.forEach((card) => {
        const project = projects[Number(card.dataset.project)];
        card.hidden = filter.dataset.filter !== 'Todos' && project.category !== filter.dataset.filter;
      });

      grid?.classList.remove('is-filtered');
      if (filter.dataset.filter !== 'Todos') grid?.classList.add('is-filtered');
    });
  });

  cards.forEach((card) => {
    card.addEventListener('click', () => showProject(Number(card.dataset.project)));
  });

  document.querySelector('.a5pp-close')?.addEventListener('click', closeProject);
  document.querySelector('#a5pp-prev')?.addEventListener('click', () => {
    showProject((currentIndex - 1 + projects.length) % projects.length);
  });
  document.querySelector('#a5pp-next')?.addEventListener('click', () => {
    showProject((currentIndex + 1) % projects.length);
  });

  viewer?.addEventListener('click', (event) => {
    if (event.target === viewer) closeProject();
  });

  document.addEventListener('keydown', (event) => {
    if (!viewer?.open) return;
    if (event.key === 'ArrowLeft') showProject((currentIndex - 1 + projects.length) % projects.length);
    if (event.key === 'ArrowRight') showProject((currentIndex + 1) % projects.length);
  });

  window.requestAnimationFrame(() => {
    cards.forEach((card, index) => {
      card.style.setProperty('--a5pp-enter-delay', `${index * 70}ms`);
    });
  });

  void isVisibleCard;
})();
