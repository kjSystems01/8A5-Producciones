# Expansión independiente (vista previa)

Esta entrega agrega una demostración optativa y reversible. Ningún HTML, CSS, JavaScript o configuración que ya existía al inicio de esta tarea se modificó.

## Archivos nuevos

- `enhancements.js`: módulo encapsulado, con activación explícita, comprobación contra inicializaciones duplicadas y eventos limitados a la interfaz nueva.
- `enhancements.css`: estilos exclusivos con prefijo `a5x-`; el panel se renderiza en Shadow DOM para aislar reglas y componentes existentes.
- `enhancements-preview.html`: página de laboratorio independiente para probar la expansión y una galería con filtro y visor ampliado. Usa únicamente versiones WebP de imágenes ya presentes.
- `EXPANSION-INDEPENDIENTE.md`: estas notas de prueba e integración.

## Funciones que puedes probar

Abre `enhancements-preview.html` usando un servidor local estático y prueba:

- Panel flotante de accesos rápidos, con navegación a páginas existentes.
- Búsqueda en texto y encabezados de la página abierta, sin modificar esos elementos.
- Ayuda rápida con información ya publicada en la página FAQ.
- Compartir la URL con la interfaz nativa del dispositivo o copiarla cuando esté disponible.
- Copiar el correo encontrado en un enlace `mailto:` existente.
- Preferencias locales del componente: animaciones suaves y contraste adicional.
- Barra de progreso, botón flotante de volver arriba, mensajes de estado y cierre con Escape.
- Filtros de galería y ampliación de imagen; controles por teclado del diálogo nativo.
- Adaptación móvil y respeto a `prefers-reduced-motion`.

El panel no inventa mensajes de disponibilidad, estadísticas ni confirmaciones. No se agregó chat. El inventario no contiene archivos de video en `assets/videos`, así que no hay un reproductor ficticio.

## Integración en páginas actuales

El módulo está integrado en las 14 páginas públicas normales mediante esta referencia:

```html
<script src="enhancements.js" data-a5x-enable="true" defer></script>
```

Se mantuvieron fuera `404.html`, `gracias.html` y esta página de vista previa. El módulo y su hoja de estilos deben publicarse junto a los HTML; el JavaScript carga el CSS aislado desde `enhancements.css`.

## Comprobaciones y límites

- Se creó una copia ZIP del proyecto y un inventario SHA-256 de los 40 archivos previos a esta expansión en el almacenamiento de la sesión.
- No se añadieron dependencias, credenciales, llamadas de rastreo ni cambios a Netlify.
- Compartir y copiar al portapapeles dependen de las capacidades y permisos del navegador.
- En páginas abiertas como `file://`, algunas funciones del navegador pueden estar limitadas; prueba con un servidor local o HTTPS.
- No se probaron integraciones de calendario, backend, autenticación ni archivos privados: requieren servicios y configuración externa.
