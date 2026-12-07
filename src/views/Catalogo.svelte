<script lang="ts">
  import { onMount } from 'svelte'
  import { URL_BASE, CLAVE_PUBLICA } from '../supabase'

  type PlatoMenu = {
    id: number
    nombre: string
    categoria: 'entrada' | 'plato_fuerte' | 'bocadito'
    precio_por_persona: number
    stock_insumos: number
  }

  const NOMBRES: Record<string, string> = {
    entrada: 'Entrada',
    plato_fuerte: 'Plato fuerte',
    bocadito: 'Bocadito'
  }

  let estadoCarga = $state<'cargando' | 'vacio' | 'exito' | 'error'>('cargando')
  let mensajeError = $state('')
  let platos = $state<PlatoMenu[]>([])
  let filtroCategoria = $state('todos')
  let busqueda = $state('')
  let orden = $state('nombre')
  let invitados = $state(50)

  const platosFiltrados = $derived.by(() => {
    const texto = busqueda.trim().toLowerCase()
    const lista = platos.filter(
      (p) =>
        (filtroCategoria === 'todos' || p.categoria === filtroCategoria) &&
        p.nombre.toLowerCase().includes(texto)
    )
    if (orden === 'precio_asc') {
      lista.sort((a, b) => a.precio_por_persona - b.precio_por_persona)
    } else if (orden === 'precio_desc') {
      lista.sort((a, b) => b.precio_por_persona - a.precio_por_persona)
    } else {
      lista.sort((a, b) => a.nombre.localeCompare(b.nombre))
    }
    return lista
  })

  function limpiar() {
    filtroCategoria = 'todos'
    busqueda = ''
    orden = 'nombre'
  }

  async function cargarCatalogo() {
    estadoCarga = 'cargando'
    mensajeError = ''
    try {
      const respuesta = await fetch(
        `${URL_BASE}/rest/v1/platos_menu?select=*&order=id.asc`,
        {
          headers: {
            apikey: CLAVE_PUBLICA,
            Authorization: `Bearer ${CLAVE_PUBLICA}`
          }
        }
      )
      if (!respuesta.ok) {
        throw new Error(`No se pudo cargar el catálogo de menús (código ${respuesta.status}).`)
      }
      platos = await respuesta.json()
      estadoCarga = platos.length === 0 ? 'vacio' : 'exito'
    } catch (err) {
      estadoCarga = 'error'
      mensajeError = err instanceof Error ? err.message : 'Error inesperado al cargar el menú.'
    }
  }

  onMount(() => {
    cargarCatalogo()
  })
</script>

<section aria-labelledby="titulo-catalogo" class="catalogo">
  <h2 id="titulo-catalogo">Catálogo de menús</h2>

  {#if estadoCarga === 'cargando'}
    <p role="status">Cargando catálogo de menús...</p>
  {:else if estadoCarga === 'error'}
    <p role="status" class="mensaje-error">Error: {mensajeError}</p>
    <button type="button" onclick={cargarCatalogo}>Reintentar</button>
  {:else if estadoCarga === 'vacio'}
    <p role="status">No hay datos: no hay platos registrados en el menú.</p>
  {:else}
    <div class="filtros-catalogo">
      <div>
        <label for="buscar-plato">Buscar por nombre</label>
        <input id="buscar-plato" type="search" bind:value={busqueda} placeholder="Ej: seco de pollo">
      </div>
      <div>
        <label for="filtro-categoria">Categoría</label>
        <select id="filtro-categoria" bind:value={filtroCategoria}>
          <option value="todos">Todas</option>
          <option value="entrada">Entrada</option>
          <option value="plato_fuerte">Plato fuerte</option>
          <option value="bocadito">Bocadito</option>
        </select>
      </div>
      <div>
        <label for="orden-plato">Ordenar por</label>
        <select id="orden-plato" bind:value={orden}>
          <option value="nombre">Nombre</option>
          <option value="precio_asc">Precio: menor a mayor</option>
          <option value="precio_desc">Precio: mayor a menor</option>
        </select>
      </div>
      <div>
        <label for="invitados-cat">Invitados (para calcular)</label>
        <input id="invitados-cat" type="number" min="1" max="1000" bind:value={invitados}>
      </div>
      <button type="button" onclick={limpiar}>Limpiar filtros</button>
    </div>

    <p role="status">{platosFiltrados.length} de {platos.length} platos</p>

    {#if platosFiltrados.length === 0}
      <p role="status">Ningún plato coincide con la búsqueda.</p>
    {:else}
      <ul class="tarjetas">
        {#each platosFiltrados as plato (plato.id)}
          <li class="tarjeta-plato">
            <h3>{plato.nombre}</h3>
            <p class="etiqueta">{NOMBRES[plato.categoria] ?? plato.categoria}</p>
            <p>${Number(plato.precio_por_persona).toFixed(2)} por persona</p>
            <p class="total">
              Para {invitados || 0} invitados:
              <strong>${(Number(plato.precio_por_persona) * (invitados || 0)).toFixed(2)}</strong>
            </p>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</section>
          