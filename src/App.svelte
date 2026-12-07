<script lang="ts">
  import Formulario from './Formulario.svelte'
  import Catalogo from './views/Catalogo.svelte'
  import MisCotizaciones from './views/MisCotizaciones.svelte'
  import Insumos from './views/Insumos.svelte'
  import Privacidad from './views/Privacidad.svelte'
  import Registro from './views/Registro.svelte'
  import Pago from './Pago.svelte'
  import { ruta, vistaActual } from './ruta.svelte.js'
  import { recibirCupon } from './cupon'

  const vista = $derived(vistaActual(ruta.hash))
  // Hito 3: si llegó por el enlace de la publicación, trae un cupón.
  const cupon = recibirCupon()
</script>

<header>
  <h1>🍽️ Manabí Catering & Banquetes</h1>
  {#if cupon}
    <p class="cupon" data-cupon={cupon.codigo}>
      Llegó por nuestra publicación: tiene el cupón
      <strong>{cupon.codigo}</strong>, 10 % menos en su primer pago.
    </p>
  {/if}
  <nav>
    <a href="#/catalogo">Catálogo</a>
    <a href="#/eventos" class="solo-con-sesion">Cotizaciones y Eventos</a>
    <a href="#/mis-cotizaciones" class="solo-con-sesion">Mis cotizaciones</a>
    <a href="#/insumos" class="solo-con-sesion">Insumos</a>
    <a href="#/privacidad">Privacidad</a>
    <a href="#/registro">Crear cuenta</a>
    <button type="button" id="cerrar-sesion" class="salir" hidden>Cerrar sesión</button>
  </nav>
</header>

<main>
  <section id="bienvenida" aria-labelledby="titulo-sesion" class="tarjeta">
    <h2 id="titulo-sesion">Bienvenida</h2>
    <p>Organiza tu boda, quince años o evento corporativo en Manabí.</p>
    <p id="estado-sesion" role="status">Sin sesión iniciada.</p>

    <form id="form-sesion" novalidate>
      <label for="correo-sesion">Correo</label>
      <input type="email" id="correo-sesion" name="correo" autocomplete="email" required>
      <label for="clave-sesion">Contraseña</label>
      <input type="password" id="clave-sesion" name="clave" autocomplete="current-password" required>
      <button type="submit">Iniciar sesión</button>
    </form>

    <form id="form-registro" novalidate hidden>
      <h3>Crear cuenta</h3>
      <label for="correo-registro">Correo</label>
      <input type="email" id="correo-registro" name="correo" autocomplete="email" required>
      <label for="clave-registro">Contraseña (mínimo 6 caracteres)</label>
      <input type="password" id="clave-registro" name="clave" autocomplete="new-password" minlength="6" required>
      <button type="submit">Crear cuenta</button>
    </form>

    <p class="cambio">
      <span id="texto-cambio">¿No tienes cuenta?</span>
      <button type="button" id="alternar" class="enlace">Regístrate aquí</button>
    </p>
  </section>

  <!-- Vista del listado: siempre en la página, solo se oculta -->
  <div class="solo-con-sesion" hidden={vista !== 'eventos'}>
    <h2>Listado de eventos activos</h2>
    <label for="filtro-estado">Filtrar por estado</label>
    <select id="filtro-estado"></select>

    <div class="tabla-ancha">
      <table>
        <caption>Seguimiento de estados de eventos y catering en Manabí</caption>
        <thead>
          <tr>
            <th scope="col">ID Evento</th>
            <th scope="col">Cliente</th>
            <th scope="col">Tipo de Evento</th>
            <th scope="col">Invitados</th>
            <th scope="col">Estado</th>
            <th scope="col">Cambiar estado</th>
          </tr>
        </thead>
        <tbody id="lista"></tbody>
      </table>
    </div>
    <p id="aviso-listado" role="status"></p>

    <section id="detalle" aria-labelledby="titulo-detalle" hidden>
      <h2 id="titulo-detalle" tabindex="-1">Detalle del evento</h2>
      <div id="detalle-contenido" role="status"></div>
      <Pago monto={100} pedido="evento-1" />
      <button type="button" id="cerrar-detalle">Cerrar detalle</button>
    </section>

    <section id="clientes" aria-labelledby="titulo-clientes" hidden>
      <h2 id="titulo-clientes">Clientes registrados</h2>
      <div class="tabla-ancha">
        <table>
          <caption>Clientes que han hecho pedidos</caption>
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Correo</th>
              <th scope="col">Teléfono</th>
            </tr>
          </thead>
          <tbody id="lista-clientes"></tbody>
        </table>
      </div>
      <p id="aviso-clientes" role="status"></p>
    </section>

    <Formulario />
  </div>

  {#if vista === 'catalogo'}
    <Catalogo />
  {:else if vista === 'mis-cotizaciones'}
    <MisCotizaciones />
  {:else if vista === 'insumos'}
    <Insumos />
  {:else if vista === 'privacidad'}
    <Privacidad />
  {:else if vista === 'registro'}
    <Registro />
  {:else if vista !== 'eventos'}
    <p role="status">Esa página no existe. <a href="#/eventos">Volver al listado</a></p>
  {/if}
</main>