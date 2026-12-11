const allowedServices = new Set([
  'Producción audiovisual',
  'Edición de video',
  'Motion graphics',
  'Contenido para redes',
  'Fotografía comercial',
  'Proyecto creativo'
]);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const maxRequestLength = 12_000;

async function readBoundedBody(request) {
  const reader = request.clone().body?.getReader();
  if (!reader) return '';

  const chunks = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxRequestLength) {
      await reader.cancel();
      throw new Error('request-too-large');
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function isValidQuote(fields) {
  const name = fields.get('name')?.trim() || '';
  const email = fields.get('email')?.trim() || '';
  const service = fields.get('project-type') || '';
  const description = fields.get('project-description')?.trim() || '';
  const scope = fields.get('project-scope')?.trim() || '';
  const deliverables = Number(fields.get('deliverables'));
  const targetDate = fields.get('target-date') || '';
  const budget = fields.get('budget')?.trim() || '';
  const references = fields.get('references')?.trim() || '';
  const parsedDate = new Date(`${targetDate}T00:00:00.000Z`);
  const validDate = !targetDate || (
    /^\d{4}-\d{2}-\d{2}$/.test(targetDate)
    && !Number.isNaN(parsedDate.getTime())
    && parsedDate.toISOString().slice(0, 10) === targetDate
  );

  return name.length >= 2 && name.length <= 120
    && emailPattern.test(email) && email.length <= 254
    && allowedServices.has(service)
    && description.length >= 20 && description.length <= 3000
    && scope.length <= 160
    && budget.length <= 80
    && references.length <= 1000
    && Number.isInteger(deliverables) && deliverables >= 1 && deliverables <= 100
    && validDate;
}

export default async (request, context) => {
  if (request.method !== 'POST') return context.next();

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > maxRequestLength) {
    return new Response('La solicitud es demasiado grande.', {
      status: 413,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }

  let body;
  try {
    body = await readBoundedBody(request);
  } catch (error) {
    if (error?.message !== 'request-too-large') throw error;
    return new Response('La solicitud es demasiado grande.', {
      status: 413,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }

  const fields = new URLSearchParams(body);
  if (fields.get('bot-field')) return new Response(null, { status: 204 });

  if (fields.get('form-name') === 'solicitud-presupuesto') {
    if (!isValidQuote(fields)) {
      return new Response('Revisa los datos de la solicitud de presupuesto.', {
        status: 400,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
    return context.next();
  }

  if (fields.get('form-name') === 'solicitud-reunion') {
    const name = fields.get('name')?.trim() || '';
    const email = fields.get('email')?.trim() || '';
    const date = fields.get('preferred-date') || '';
    const time = fields.get('preferred-time') || '';
    const timezone = fields.get('timezone')?.trim() || '';
    const purpose = fields.get('meeting-purpose')?.trim() || '';
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);
    const validTime = /^\d{2}:\d{2}$/.test(time);
    if (name.length < 2 || name.length > 120 || !emailPattern.test(email) || email.length > 254
      || !validDate || !validTime || timezone.length < 2 || timezone.length > 80
      || purpose.length < 10 || purpose.length > 2000) {
      return new Response('Revisa los datos de la solicitud de reunión.', {
        status: 400,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
    return context.next();
  }

  const name = fields.get('name')?.trim() || '';
  const email = fields.get('email')?.trim() || '';
  const service = fields.get('project-type') || '';
  const message = fields.get('message')?.trim() || '';

  const valid = name.length >= 2 && name.length <= 120
    && emailPattern.test(email) && email.length <= 254
    && allowedServices.has(service)
    && message.length >= 10 && message.length <= 4000;

  if (!valid) {
    return new Response('Datos de contacto no válidos.', {
      status: 400,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }

  return context.next();
};