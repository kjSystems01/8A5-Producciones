(() => {
  'use strict';

  const cards = [...document.querySelectorAll('.portfolio-item[data-project]')];
  const grid = document.querySelector('.portfolio-grid');
  if (!grid || !cards.length) return;

  const toolbar = document.createElement('div');
  toolbar.className = 'a5p-search';
  toolbar.innerHTML = `
    <label for="a5p-portfolio-search">Buscar proyecto</label>
    <div class="a5p-search-control">
      <input id="a5p-portfolio-search" type="search" autocomplete="off" placeholder="Título, categoría o servicio">
      <span id="a5p-portfolio-count" aria-live="polite"></span>
    </div>
  `;

  const filters = grid.previousElementSibling;
  if (filters?.classList.contains('portfolio-filters')) {
    filters.insertAdjacentElement('afterend', toolbar);
  } else {
    grid.before(toolbar);
  }

  const input = toolbar.querySelector('#a5p-portfolio-search');
  const count = toolbar.querySelector('#a5p-portfolio-count');

  const updateSearch = () => {
    const query = input.value.trim().toLocaleLowerCase('es');
    let visible = 0;

    cards.forEach((card) => {
      const text = card.textContent.toLocaleLowerCase('es');
      const matches = !query || text.includes(query);
      card.hidden = !matches;
      if (matches) visible += 1;
    });

    count.textContent = `${visible} ${visible === 1 ? 'proyecto' : 'proyectos'}`;
  };

  input.addEventListener('input', updateSearch);
  updateSearch();
})();
