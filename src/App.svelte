<script lang="ts">
  import Formulario from './Formulario.svelte'
  import Catalogo from './views/Catalogo.svelte'
  import MisCotizaciones from './views/MisCotizaciones.svelte'
  import Insumos from './views/Insumos.svelte'
  import Privacidad from './views/Privacidad.svelte'
  import Registro from './views/Registro.svelte'
  import { ruta, vistaActual } from './ruta.svelte.js'
  import { recibirCupon } from './cupon'

  const vista = $derived(vistaActual(ruta.hash))
  // Hito 3: si llegó por el enlace de la publicación, trae un cupón.
  const cupon = recibirCupon()
</script>

<header>
  <h1>Panel de gestión de banquetes y eventos</h1>
  {#if cupon}
    <p class="cupon" data-cupon={cupon.codigo}>
      Llegó por nuestra publicación: tiene el cupón
      <strong>{cupon.codigo}</strong>, 10 % menos en su primer pago.
    </p>
  {/if}
  <nav>
    <a href="#/catalogo">Catálogo</a>
    <a href="#/eventos">Cotizaciones y Eventos</a>
    <a href="#/mis-cotizaciones">Mis cotizaciones</a>
    <a href="#/insumos">Insumos</a>
    <a href="#/privacidad">Privacidad</a>
    <a href="#/registro">Crear cuenta</a> <!-- NUEVO -->
  </nav>
</header>

<main>
  <section aria-labelledby="titulo-sesion">
    <h2 id="titulo-sesion">Sesión</h2>
    <p id="estado-sesion" role="status">Sin sesión iniciada.</p>
    <form id="form-sesion" novalidate>
      <label for="correo-sesion">Correo</label>
      <input type="email" id="correo-sesion" name="correo" required>
      <label for="clave-sesion">Contraseña</label>
      <input type="password" id="clave-sesion" name="clave" required>
      <button type="submit">Iniciar sesión</button>
    </form>
    <button type="button" id="cerrar-sesion" hidden>Cerrar sesión</button>
  </section>

  <!-- Vista del listado: siempre en la página, solo se oculta -->
  <div hidden={vista !== 'eventos'}>
    <h2>Listado de eventos activos</h2>
    <label for="filtro-estado">Filtrar por estado</label>
    <select id="filtro-estado"></select>

    <!-- CAMBIO -->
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
            <!-- CAMBIO -->
            <th scope="col">Cambiar estado</th>
          </tr>
        </thead>
        <!-- CAMBIO -->
        <tbody id="lista"></tbody>
      </table>
    </div>
    <!-- CAMBIO -->
    <p id="aviso-listado" role="status"></p>
    <section id="detalle" aria-labelledby="titulo-detalle" hidden>
      <h2 id="titulo-detalle" tabindex="-1">Detalle del evento</h2>
      <div id="detalle-contenido" role="status"></div>
      <button type="button" id="cerrar-detalle">Cerrar detalle</button>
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
  {:else if vista === 'registro'} <!-- NUEVO -->
    <Registro /> <!-- NUEVO -->
  {:else if vista !== 'eventos'}
    <p role="status">Esa página no existe. <a href="#/eventos">Volver al listado</a></p>
  {/if}
</main>