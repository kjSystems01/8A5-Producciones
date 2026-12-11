# Configuración externa pendiente

El sitio puede aceptar formularios de contacto, cotización y solicitud de reunión mediante Netlify Forms. Las solicitudes no deben presentarse como reservaciones confirmadas hasta que exista una integración de calendario y un backend que registre la reserva.

## Servicios necesarios

- **Correo:** un proveedor transaccional configurado desde Netlify Functions o Netlify Notifications. No hay credenciales reales incluidas.
- **Calendario:** Google Calendar u otro proveedor con OAuth oficial para consultar disponibilidad real y crear, cancelar o reprogramar reuniones.
- **Base de datos:** una base protegida para usuarios, proyectos, entregas y historial administrativo.
- **Almacenamiento privado:** almacenamiento con enlaces temporales y permisos de acceso.
- **Autenticación:** Netlify Identity u otro proveedor con sesiones seguras y autorización en servidor.

No se ha creado un sistema falso de inicio de sesión ni un panel administrativo estático. Se requieren las cuentas y credenciales anteriores para implementarlos sin exponer datos sensibles.
