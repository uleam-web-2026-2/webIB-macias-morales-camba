## Decisión 1 — la tabla en pantalla estrecha
Elegimos la opción 2 (Cada fila se convierte en un bloque con sus datos uno debajo de otro mediante estilos responsivos) porque en pantallas de celulares pequeños (360 píxeles) una tabla con 5 columnas se desborda y deforma la interfaz de control. 
Para el rol de Administrador, la consecuencia es que podrá revisar los eventos y sus estados operativos con un desplazamiento vertical natural y táctil sin sufrir con el zoom horizontal. 
Lo que se pierde es la vista global comparativa de lado a lado de una tabla de escritorio, pero se gana una lectura fluida en campo o desde dispositivos móviles.

## Decisión 2 — Elección de columnas esenciales
Elegimos mostrar estrictamente 5 columnas (ID Evento, Cliente, Tipo de Evento, Invitados y Estado) porque son los datos críticos que el Administrador de catering necesita de un solo vistazo para priorizar la compra de insumos y la preparación en cocina. 
La consecuencia es que la pantalla principal se mantiene limpia y rápida de procesar. 
Lo que se pierde en esta vista general es el detalle de los platos específicos seleccionados o el desglose de los chefs asignados, los cuales requerirán un clic de detalle adicional.

## Semana 10 · dónde vive cada cosa

| Dato | Clase | Dónde vive | Por qué ahí | Qué arriesga |
| --- | --- | --- | --- | --- |
| Su entidad principal (eventos) | Negocio | Supabase (`eventos_pedido`) es la fuente; en el navegador solo hay una copia en memoria (`datos.ts`) | Porque los datos pertenecen al negocio real y deben reflejar la fuente oficial compartida. | Desincronización entre pantallas si otra persona modifica un estado en paralelo, razón por la cual hizo falta implementar la Fase 5. |
| El token | Sesión | `localStorage` (`manabi.sesion`) | Para que la sesión sobreviva aunque se recargue la página o se cierre la pestaña. | Que scripts malintencionados puedan leerlo localmente o que falle si el token vence (probado ingresando un token inválido como `abc.def.ghi`, donde la página no se rompió y mostró correctamente el mensaje de sesión vencida). |
| El filtro | Interfaz | `localStorage` (`manabi.filtro`) | Es una preferencia visual de la usuaria, no un dato crítico, permitiendo recordar la selección al recargar. | Que si se manipula o corrompe, la aplicación simplemente vuelve por defecto a "todos". |
| El borrador | Interfaz | `sessionStorage` (`manabi.borrador`) | Es información efímera que solo sirve mientras se llena el formulario en esa pestaña. | Que al cerrar la pestaña o el navegador se pierda; además, al probarlo se comprobó que una pestaña nueva no lo ve, y no guarda datos sensibles ya que el formulario no maneja contraseñas. |

### La copia vieja

**Opciones que consideramos:**
1. Cambio condicionado en la consulta del PATCH (añadiendo el filtro de estado actual en la URL).
2. Leer la base de datos antes de escribir para validar el estado fresco.
3. Añadir una columna de versión en la base de datos que se incremente en cada actualización.

**La que elegimos y por qué:** 
Elegimos la opción 1 (**Cambio condicionado**), porque Supabase evalúa la condición de manera atómica en el mismo instante en que escribe, evitando cualquier ventana de tiempo donde ocurran conflictos.

**La que descartamos y por qué:** 
Descartamos la opción 2 (Leer antes de escribir) porque deja un pequeño "hueco" de tiempo entre la lectura y el PATCH donde otro usuario podría modificar el estado. También descartamos la opción 3 porque, aunque es la más robusta de todas, exige modificar la estructura de la tabla y resulta más pesada y compleja para la escala de este proyecto.

**Qué pasa ahora en la pantalla de A:** 
Cuando A intenta cambiar un evento que ya fue modificado en otra pantalla, Supabase devuelve cero filas afectadas (`length === 0`). En ese momento se activa `explicarVacio`, la cual vuelve a consultar el evento directamente en Supabase: si el estado actual es diferente, se determina que era una copia vieja, mostrando el aviso de desincronización y actualizando automáticamente la interfaz; por el contrario, si el estado sigue siendo el mismo, se interpreta que el cambio falló por falta de permiso, mostrando el aviso de la Fase 1. Esta validación dual es la razón por la cual siguen funcionando ambos avisos correctamente tal como lo pide el taller.

## Semana 13 instalar y abrir sin señal

### D1 Qué se guarda al instalar
* **Lista `BASE`:** Contiene `["/", "/manifest.webmanifest", "/icono-192.png", "/icono-512.png"]`. Se guarda la raíz `/` para que el shell HTML de *Manabí Catering & Banquetes* abra sin señal, el manifiesto para conservar la configuración instalable y ambos íconos PNG para que el sistema los tenga disponibles offline.
* **Por qué `/assets/` no está escrito en la lista:** Vite genera nombres con hash único en cada compilación (por ejemplo, `/assets/index-CThqfKBP.js`). Como cambian en cada `npm run build`, `guardarBase()` lee el HTML recién guardado y extrae dinámicamente todas las rutas que empiezan con `/assets/`.
* **Qué no guardamos al instalar:** No guardamos las respuestas de la API de Supabase (`eventos_pedido`, `clientes`) ni las peticiones de escritura (`POST`, `PATCH`). Los datos cambian constantemente según los pedidos y estados de los eventos, y deben obtenerse frescos de la red cuando hay conexión.

### D2 Primero la caché o primero la red

| Petición | Estrategia | Por qué |
| --- | --- | --- |
| `/assets/...` | Primero caché (`primeroCache`) | Vite cambia el hash del nombre de archivo cada vez que cambia su contenido; si el nombre coincide en `manabi-v1`, el archivo es idéntico y nunca queda desactualizado. |
| `/` (la página) | Primero red (`primeroRed`) | Garantiza que, habiendo internet, el usuario reciba el `index.html` más reciente con los enlaces a los nuevos `/assets/`, evitando que la aplicación quede congelada en una versión vieja. |
| Lecturas de Supabase | Primero red (`primeroRed`) | Prioriza mostrar los eventos y clientes actualizados desde la base de datos; solo si falla la conexión entrega la última copia guardada en caché. |
| Escrituras (`POST`, `PATCH`) | Solo red (el SW las ignora) | Un cambio de estado o un nuevo pedido de catering no se puede responder con una copia vieja; sin conexión debe fallar hasta implementar la cola de sincronización. |

### D3 Lo que ve el usuario sin red
* **Con una sola visita:** Ve la interfaz principal de *Manabí Catering & Banquetes* con la sesión iniciada, pero sin registros en la tabla y con el mensaje `No se pudieron cargar los eventos. Revise su conexión e intente de nuevo.`, porque en la visita inicial el service worker se instala pero aún no controla las peticiones `GET` de datos.
* **Si intenta escribir sin red:** La operación falla y muestra `Error: no hubo respuesta. El evento no cambió.`. Está bien esta semana porque primero se escribe en la fuente (Supabase) y el manejo de operaciones pendientes sin conexión corresponde a la Semana 14.
* **Al cerrar sesión, cortar la red y recargar:** La aplicación recarga mostrando el formulario de inicio de sesión (`Iniciar sesión`) sin los datos protegidos en pantalla, aunque en el almacenamiento caché del navegador (`manabi-v1`) siguen existiendo las respuestas previas de `eventos_pedido` hasta que se borren los datos del sitio.
* **En una computadora compartida:** Si otra persona abre las herramientas de desarrollo (`Cache Storage`) o el navegador en esa misma máquina después de que el administrador cerró sesión, podría inspeccionar las respuestas JSON de clientes y eventos que quedaron guardadas en `manabi-v1`. En equipos compartidos se debe borrar los datos del sitio al salir.

## Hito 3

### 1. Operación sin señal
**Qué elegimos:** Cambiar el estado de un evento (el administrador la hace en el lugar del evento, donde a veces no hay cobertura). Si al volver la señal el evento ya cambió en Supabase, la fuente gana: se descarta el cambio pendiente y se avisa.
**Qué descartamos:** Descartamos la regla «el último gana» porque, si otro usuario o proceso ya actualizó el evento en Supabase mientras no había cobertura, sobrescribirlo al reconectar borraría un cambio válido y dejaría inconsistente el estado real del evento.
**Por qué:** Porque Supabase es la fuente única de verdad; descartar el cambio pendiente cuando ya hubo actualización remota y avisar al administrador evita sobrescrituras silenciosas y mantiene la integridad de los datos.

### 2. Por qué el pago no funciona sin señal
**Por qué:** Porque un pago requiere validación y confirmación en línea de la pasarela; no se puede aprobar ni dejar como «pendiente» sin conexión, ya que se correría el riesgo de registrar un pago falso, duplicar cobros o confirmar un evento sin respaldo real.

### 3. Framework del módulo de pago
**Qué elegimos:** Un módulo independiente y ligero en TypeScript (`src/moduloPago.ts`) conectado por variable de entorno (`VITE_MODULO_PAGO_URL`), sin incorporar un framework pesado dentro de la aplicación principal.
**Qué descartamos:** Descartamos integrar un framework o SDK pesado adicional para el pago, porque aumentaría el tamaño del paquete, añadiría dependencias innecesarias y dificultaría aislar errores de red.
**Por qué:** Porque una integración modular y ligera facilita el mantenimiento, acelera la carga en conexiones móviles lentas y permite probar el flujo de pago de forma controlada.

### 4. Escrituras que deben ir juntas
**Qué elegimos:** Agrupar como una unidad lógica las operaciones relacionadas (como el registro del evento/cotización y sus datos o estados asociados) para garantizar que no queden registros incompletos si una escritura falla.
**Qué descartamos:** Descartamos realizar escrituras sueltas independientes sin validar el conjunto, porque dejar un pedido guardado sin su estado o relación correspondiente rompe la coherencia del sistema.
**Por qué:** Porque en la gestión de catering y banquetes la información solo es útil si todas las partes del registro quedan consistentes entre sí.

### 5. Qué cambiamos por las pruebas con usuarios
**Qué cambiamos:** Corregimos el nombre de la columna `categoría` en `Insumos.svelte`, configuramos correctamente las variables de entorno (`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`) para eliminar los errores `404` y `401` en producción, y ajustamos los mensajes de error cuando no hay respuesta de red al intentar modificar un evento.
**Por qué:** Porque durante las pruebas reales se detectó que ciertas vistas fallaban al cargar datos en despliegue y que el usuario necesitaba avisos claros cuando una operación de escritura no se completaba por falta de señal.

### 6. La IA en el producto
**Qué elegimos:** No incluimos asistente con IA en esta entrega.
**Qué descartamos:** Descartamos incorporar un chat o asistente basado en IA dentro del producto web en esta etapa.
**Por qué:** Porque no aporta valor crítico al flujo operativo principal del negocio en este hito y añadiría complejidad, latencia y dependencia de servicios externos innecesarios.

**Evidencias de prueba:**
- Operación sin conexión (petición rechazada sin alterar datos locales): ![Sin señal](hito3/capturas/sin_senal_error.png)
- Reconexión y validación de fuente en Supabase (la fuente gana): ![Con señal](hito3/capturas/con_senal_fuente_gana.png)