(() => {
  'use strict';

  const modal = document.querySelector('#project-modal');
  const modalCopy = modal?.querySelector('.modal-copy');
  const cards = [...document.querySelectorAll('.portfolio-item[data-project]')];
  if (!modal || !modalCopy || cards.length === 0) return;

  const projects = cards.map((card) => {
    const image = card.querySelector('img');
    return {
      image: image?.getAttribute('src') || '',
      alt: image?.getAttribute('alt') || '',
      title: card.querySelector('.portfolio-meta strong')?.textContent || '',
      category: card.querySelector('.portfolio-meta small')?.textContent || ''
    };
  });

  let currentIndex = 0;
  const nav = document.createElement('div');
  nav.className = 'a5p-modal-nav';
  nav.innerHTML = '<button type="button" data-a5p-prev aria-label="Proyecto anterior">←</button><span data-a5p-position>01 / 04</span><button type="button" data-a5p-next aria-label="Proyecto siguiente">→</button>';
  modalCopy.append(nav);

  const position = nav.querySelector('[data-a5p-position]');
  const image = modal.querySelector('#modal-image');
  const title = modal.querySelector('#modal-title');
  const category = modal.querySelector('#modal-category');

  const showProject = (index) => {
    currentIndex = (index + projects.length) % projects.length;
    const project = projects[currentIndex];
    if (image) { image.src = project.image; image.alt = project.alt; }
    if (title) title.textContent = project.title;
    if (category) category.textContent = String(currentIndex + 1).padStart(2, '0') + ' / ' + project.category;
    if (position) position.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
  };

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      showProject(Number(card.dataset.project));
    });
  });

  nav.querySelector('[data-a5p-prev]')?.addEventListener('click', () => showProject(currentIndex - 1));
  nav.querySelector('[data-a5p-next]')?.addEventListener('click', () => showProject(currentIndex + 1));

  document.addEventListener('keydown', (event) => {
    if (!modal.open) return;
    if (event.key === 'ArrowLeft') showProject(currentIndex - 1);
    if (event.key === 'ArrowRight') showProject(currentIndex + 1);
  });
})();
