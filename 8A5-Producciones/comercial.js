(() => {
  'use strict';

  const form = document.querySelector('#a5c-tour-form');
  if (!form) return;

  const departure = form.querySelector('#a5c-tour-departure');
  const returnDate = form.querySelector('#a5c-tour-return');
  const review = form.querySelector('#a5c-tour-review');
  const summary = form.querySelector('#a5c-tour-summary');
  const submitButton = form.querySelector('#a5c-tour-submit');
  const status = form.querySelector('#a5c-tour-status');
  const labels = new Map(
    [...form.querySelectorAll('label[for]')].map((label) => [
      label.htmlFor,
      label.textContent.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s*\*\s*/g, '').trim()
    ])
  );
  let reviewed = false;

  const today = new Date();
  const todayValue = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  departure.min = todayValue;
  returnDate.min = todayValue;

  const validateDateRange = () => {
    returnDate.min = departure.value || todayValue;
    const invalidRange = departure.value && returnDate.value && returnDate.value < departure.value;
    returnDate.setCustomValidity(invalidRange ? 'La fecha de regreso no puede ser anterior a la fecha de salida.' : '');
  };

  const fieldLabel = (field) => labels.get(field.id) || field.name;
  const fieldValue = (field) => {
    if (field.type === 'checkbox') return field.checked ? 'Sí' : 'No';
    if (field.type === 'number' && field.value === '') return 'No indicado';
    return field.value.trim() || 'No indicado';
  };

  const showReview = () => {
    validateDateRange();
    if (!form.reportValidity()) return false;

    summary.replaceChildren();
    [...form.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]), select, textarea')]
      .filter((field) => field.name !== 'a5c-bot-field')
      .forEach((field) => {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const value = document.createElement('dd');
        term.textContent = fieldLabel(field);
        value.textContent = fieldValue(field);
        row.append(term, value);
        summary.append(row);
      });

    review.hidden = false;
    reviewed = true;
    submitButton.textContent = 'Confirmar y enviar solicitud';
    status.textContent = 'Revisa los datos. El envío no es una reserva ni confirma disponibilidad.';
    review.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    return true;
  };

  form.addEventListener('input', (event) => {
    if (event.target === departure || event.target === returnDate) validateDateRange();
    if (!reviewed) return;
    reviewed = false;
    review.hidden = true;
    submitButton.textContent = 'Revisar solicitud';
    status.textContent = 'Los datos cambiaron. Revisa la solicitud antes de enviarla.';
  });

  form.addEventListener('change', (event) => {
    if (event.target === departure || event.target === returnDate) validateDateRange();
    if (!reviewed) return;
    reviewed = false;
    review.hidden = true;
    submitButton.textContent = 'Revisar solicitud';
    status.textContent = 'Los datos cambiaron. Revisa la solicitud antes de enviarla.';
  });

  form.addEventListener('submit', (event) => {
    validateDateRange();
    if (!reviewed) {
      event.preventDefault();
      showReview();
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Enviando solicitud…';
    status.textContent = 'Esperando la respuesta de Netlify Forms. No cierres esta página.';
  });
})();
