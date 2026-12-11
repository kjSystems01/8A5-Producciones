# Sistema de animaciones

El sitio usa CSS y JavaScript nativos; no carga GSAP ni otras bibliotecas de animación. Los efectos se activan en `css/style.css` y `js/script.js`.

## Efectos incluidos

- Entrada breve de página y revelado secuencial del hero.
- Apariciones al desplazarse con `IntersectionObserver`, incluyendo una entrada tipo máscara para imágenes de proyectos.
- Progreso de lectura actualizado con `requestAnimationFrame`.
- Microinteracciones en botones, servicios, FAQ, menú, modal y filtros del portafolio.
- Ligera inclinación de tarjetas únicamente en dispositivos con puntero preciso; se conserva el cursor nativo.

## Accesibilidad y configuración

- `prefers-reduced-motion: reduce` desactiva las animaciones, los desplazamientos suaves y la inclinación.
- No se sustituye ni anima el cursor del sistema; en pantallas táctiles no se activa la inclinación.
- No se necesita configuración adicional ni claves externas. Las imágenes y el contenido siguen disponibles sin GSAP.
- Las transiciones entre páginas se limitan a una entrada breve; no interceptan enlaces, navegación directa ni el botón Atrás.
