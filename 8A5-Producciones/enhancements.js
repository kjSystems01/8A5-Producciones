(() => {
  'use strict';

  const script = document.currentScript;
  if (!script || script.dataset.a5xEnable !== 'true' || !document.body) return;
  if (document.getElementById('a5x-host')) return;

  const host = document.createElement('div');
  host.id = 'a5x-host';
  const shadow = host.attachShadow({ mode: 'open' });
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('./enhancements.css', script.src).href;
  shadow.append(stylesheet);
  const interfaceRoot = document.createElement('div');
  interfaceRoot.innerHTML = `
    <div class="a5x-ui">
      <div class="a5x-progress" role="progressbar" aria-label="Progreso de lectura" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span class="a5x-progress-fill"></span>
      </div>
      <span class="a5x-orbit" aria-hidden="true"></span>
      <section class="a5x-panel" id="a5x-panel" aria-label="Herramientas adicionales" hidden>
        <div class="a5x-panel-head">
          <div><p class="a5x-kicker">8A5 / EXTRAS</p><h2>Accesos rápidos</h2></div>
          <button class="a5x-icon-button" type="button" data-a5x-action="close" aria-label="Cerrar herramientas">×</button>
        </div>
        <div class="a5x-actions">
          <button type="button" data-a5x-action="search">Buscar en esta página</button>
          <button type="button" data-a5x-action="faq">Ayuda rápida</button>
          <button type="button" data-a5x-action="share">Compartir página</button>
          <button type="button" data-a5x-action="copy-email">Copiar email de contacto</button>
          <button type="button" data-a5x-action="calm" aria-pressed="false">Efectos suaves: desactivados</button>
          <button type="button" data-a5x-action="contrast" aria-pressed="false">Contraste adicional: desactivado</button>
        </div>
        <nav class="a5x-links" aria-label="Enlaces rápidos">
          <a href="/proyectos.html">Portafolio <span aria-hidden="true">↗</span></a>
          <a href="/cotizador.html">Cotización <span aria-hidden="true">↗</span></a>
          <a href="/reserva.html">Solicitar reunión <span aria-hidden="true">↗</span></a>
          <a href="/contacto.html">Contacto <span aria-hidden="true">↗</span></a>
        </nav>
        <div class="a5x-tool-view" data-a5x-view="search" hidden>
          <label for="a5x-search">Buscar títulos y secciones</label>
          <input id="a5x-search" type="search" maxlength="100" autocomplete="off" placeholder="Escribe para buscar">
          <p class="a5x-result-count" aria-live="polite"></p>
          <ul class="a5x-search-results"></ul>
        </div>
        <div class="a5x-tool-view" data-a5x-view="faq" hidden>
          <h3>Ayuda rápida</h3>
          <details><summary>¿Qué servicios ofrecen?</summary><p>Producción audiovisual, edición de video, motion graphics, contenido para redes, fotografía comercial y proyectos creativos.</p></details>
          <details><summary>¿Cómo solicito una cotización?</summary><p>Usa el formulario de cotización para enviar los detalles del proyecto. El equipo revisará el alcance.</p></details>
          <details><summary>¿Cuándo se confirma una reunión?</summary><p>Enviar una solicitud no confirma una hora. El equipo debe responder para coordinarla.</p></details>
          <a class="a5x-text-link" href="/faq.html">Ver todas las preguntas <span aria-hidden="true">↗</span></a>
        </div>
        <p class="a5x-status" role="status" aria-live="polite"></p>
      </section>
      <button class="a5x-top" type="button" data-a5x-action="top" aria-label="Volver arriba" hidden>↑</button>
      <button class="a5x-launcher" type="button" aria-expanded="false" aria-controls="a5x-panel">
        <span class="a5x-launcher-icon" aria-hidden="true">✳</span><span>Herramientas</span>
      </button>
    </div>
  `;
  shadow.append(interfaceRoot);
  document.body.append(host);

  const root = shadow.querySelector('.a5x-ui');
  const panel = shadow.querySelector('.a5x-panel');
  const launcher = shadow.querySelector('.a5x-launcher');
  const status = shadow.querySelector('.a5x-status');
  const progress = shadow.querySelector('.a5x-progress');
  const progressFill = shadow.querySelector('.a5x-progress-fill');
  const topButton = shadow.querySelector('.a5x-top');
  const searchInput = shadow.querySelector('#a5x-search');
  const searchResults = shadow.querySelector('.a5x-search-results');
  const resultCount = shadow.querySelector('.a5x-result-count');
  let scrollFrame = 0;
  let toastTimer;

  const announce = (message) => {
    status.textContent = message;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { status.textContent = ''; }, 4500);
  };

  const closeViews = () => {
    shadow.querySelectorAll('[data-a5x-view]').forEach((view) => { view.hidden = true; });
  };

  const setPanelOpen = (open) => {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    if (open) shadow.querySelector('[data-a5x-action="search"]').focus();
    else launcher.focus();
  };

  const buildSearchResults = (query) => {
    searchResults.replaceChildren();
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) {
      resultCount.textContent = 'Busca encabezados o texto de las secciones públicas.';
      return;
    }

    const entries = [...document.querySelectorAll('main h1, main h2, main h3, main p')]
      .filter((element) => !host.contains(element))
      .map((element) => {
        const section = element.closest('section[id]');
        const heading = section?.querySelector('h1, h2, h3');
        return {
          text: element.textContent.trim().replace(/\s+/g, ' '),
          label: heading?.textContent.trim().replace(/\s+/g, ' ') || element.textContent.trim().replace(/\s+/g, ' '),
          id: section?.id,
          sectionText: section?.textContent.toLocaleLowerCase() || ''
        };
      })
      .filter((entry) => entry.id && entry.text.length > 0 && entry.sectionText.includes(needle));

    const unique = [...new Map(entries.map((entry) => [entry.id, entry])).values()].slice(0, 8);
    if (!unique.length) {
      resultCount.textContent = 'No se encontraron secciones para esa búsqueda.';
      return;
    }

    unique.forEach((entry) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${encodeURIComponent(entry.id)}`;
      link.textContent = entry.label;
      item.append(link);
      searchResults.append(item);
    });
    resultCount.textContent = `${unique.length} ${unique.length === 1 ? 'sección encontrada' : 'secciones encontradas'}.`;
  };

  const updateScrollTools = () => {
    scrollFrame = 0;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const value = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    progress.setAttribute('aria-valuenow', String(Math.round(value)));
    progressFill.style.transform = `scaleX(${value / 100})`;
    topButton.hidden = window.scrollY < 420;
  };

  window.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(updateScrollTools);
  }, { passive: true });
  window.addEventListener('resize', updateScrollTools, { passive: true });
  updateScrollTools();

  launcher.addEventListener('click', () => {
    const open = launcher.getAttribute('aria-expanded') !== 'true';
    root.toggleAttribute('data-glow', open);
    if (open) setPanelOpen(true);
    else {
      panel.hidden = true;
      launcher.setAttribute('aria-expanded', 'false');
    }
  });

  shadow.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-a5x-action]');
    if (button) {
      const action = button.dataset.a5xAction;
      if (action === 'close') {
        root.removeAttribute('data-glow');
        setPanelOpen(false);
        return;
      }
      if (action === 'top') {
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        return;
      }
      if (action === 'search' || action === 'faq') {
        const view = shadow.querySelector(`[data-a5x-view="${action}"]`);
        const wasOpen = !view.hidden;
        closeViews();
        view.hidden = wasOpen;
        if (action === 'search' && !wasOpen) searchInput.focus();
        return;
      }
      if (action === 'calm' || action === 'contrast') {
        const attribute = action === 'calm' ? 'data-calm' : 'data-contrast';
        const enabled = root.hasAttribute(attribute);
        root.toggleAttribute(attribute, !enabled);
        button.setAttribute('aria-pressed', String(!enabled));
        button.textContent = action === 'calm'
          ? `Efectos suaves: ${enabled ? 'desactivados' : 'activados'}`
          : `Contraste adicional: ${enabled ? 'desactivado' : 'activado'}`;
        announce(action === 'calm' ? 'Preferencia visual actualizada.' : 'Contraste de las herramientas actualizado.');
        return;
      }
      if (action === 'copy-email') {
        const email = document.querySelector('a[href^="mailto:"]')?.getAttribute('href')?.slice(7).split('?')[0];
        if (!email) {
          announce('No se encontró un email de contacto en esta página.');
          return;
        }
        try {
          await navigator.clipboard.writeText(decodeURIComponent(email));
          announce('Email de contacto copiado.');
        } catch (error) {
          announce('No se pudo copiar. Puedes contactar desde el enlace de email de esta página.');
        }
        return;
      }
      if (action === 'share') {
        const shareData = { title: document.title, url: window.location.href };
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(shareData);
            announce('Página compartida.');
          } catch (error) {
            if (error?.name !== 'AbortError') announce('No se pudo compartir desde este dispositivo.');
          }
        } else {
          try {
            await navigator.clipboard.writeText(shareData.url);
            announce('Enlace de la página copiado.');
          } catch (error) {
            announce('Tu navegador no permite compartir o copiar el enlace.');
          }
        }
      }
    }

    if (event.target.closest('.a5x-search-results a')) {
      closeViews();
      panel.hidden = true;
      launcher.setAttribute('aria-expanded', 'false');
    }
  });

  shadow.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      root.removeAttribute('data-glow');
      setPanelOpen(false);
    }
  });
  searchInput.addEventListener('input', () => buildSearchResults(searchInput.value));

  const gallery = document.querySelector('.a5x-gallery');
  if (gallery) {
    const cards = [...gallery.querySelectorAll('[data-a5x-category]')];
    gallery.querySelectorAll('[data-a5x-filter]').forEach((filter) => {
      filter.addEventListener('click', () => {
        gallery.querySelectorAll('[data-a5x-filter]').forEach((button) => {
          button.setAttribute('aria-pressed', String(button === filter));
        });
        cards.forEach((card) => {
          card.hidden = filter.dataset.a5xFilter !== 'all' && card.dataset.a5xCategory !== filter.dataset.a5xFilter;
        });
      });
    });

    const dialog = gallery.querySelector('.a5x-lightbox');
    const dialogImage = dialog?.querySelector('img');
    const dialogCaption = dialog?.querySelector('figcaption');
    gallery.addEventListener('click', (event) => {
      const imageButton = event.target.closest('[data-a5x-image]');
      if (!imageButton || !dialog || !dialogImage || !dialogCaption) return;
      const image = imageButton.querySelector('img');
      if (!image) return;
      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt;
      dialogCaption.textContent = imageButton.dataset.a5xCaption || image.alt;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
    gallery.querySelector('[data-a5x-close]')?.addEventListener('click', () => {
      if (typeof dialog?.close === 'function') dialog.close();
      else dialog?.removeAttribute('open');
    });
    dialog?.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
})();
