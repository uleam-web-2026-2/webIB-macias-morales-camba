# Módulo de pago

Dirección de publicación: https://playful-travesseiro-160cf7.netlify.app/modulo-pago.js

## Contrato del componente `<modulo-pago>`

### Atributos
- `monto`: número con el valor a cobrar.
- `pedido`: texto con el identificador del pedido o evento.
- `cupon`: texto con el código de cupón (opcional, vacío si no aplica).

### Eventos
- `pago-completado`: se dispara cuando el pago se aprueba (incluye datos en `event.detail`, como referencia o cupón usado).
- `pago-rechazado`: se dispara cuando el pago es rechazado.