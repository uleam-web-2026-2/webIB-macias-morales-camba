<section aria-labelledby="titulo-catalogo">
  <h2 id="titulo-catalogo">Catálogo de menús</h2>
  <p role="status">Cargando el catálogo…</p>
</section>
<script lang="ts">
  import { onMount } from 'svelte'

  type PlatoMenu = {
    id: number
    nombre: string
    categoria: 'entrada' | 'plato_fuerte' | 'bocadito'
    precio_por_persona: number
    stock_insumos: number
  }

  let estadoCarga = $state<'cargando' | 'vacio' | 'exito' | 'error'>('cargando')
  let mensajeError = $state('')
  let platos = $state<PlatoMenu[]>([])
  let filtroCategoria = $state<string>('todos')

  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? ''
  const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

  const platosFiltrados = $derived(
    filtroCategoria === 'todos'
      ? platos
      : platos.filter((p) => p.categoria === filtroCategoria)
  )

  async function cargarCatalogo() {
    estadoCarga = 'cargando'
    mensajeError = ''

    try {
      const respuesta = await fetch(
        `${SUPABASE_URL}/rest/v1/platos_menu?select=*&order=id.asc`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          }
        }
      )

      if (!respuesta.ok) {
        throw new Error(`No se pudo cargar el catálogo de menús (código ${respuesta.status}).`)
      }

      const datos: PlatoMenu[] = await respuesta.json()
      platos = datos

      if (platos.length === 0) {
        estadoCarga = 'vacio'
      } else {
        estadoCarga = 'exito'
      }
    } catch (err) {
      estadoCarga = 'error'
      mensajeError = err instanceof Error ? err.message : 'Error inesperado al cargar el menú.'
    }
  }

  onMount(() => {
    cargarCatalogo()
  })
</script>

<section aria-labelledby="titulo-catalogo">
  <h2 id="titulo-catalogo">Catálogo de menús</h2>

  {#if estadoCarga === 'cargando'}
    <p role="status">Cargando catálogo de menús...</p>
  {:else if estadoCarga === 'error'}
    <p role="status" class="mensaje-error">Error: {mensajeError}</p>
    <button type="button" onclick={cargarCatalogo}>Reintentar</button>
  {:else if estadoCarga === 'vacio'}
    <p role="status">No hay datos: no hay platos registrados en el menú.</p>
  {:else}
    <div>
      <label for="filtro-categoria">Filtrar por categoría</label>
      <select id="filtro-categoria" bind:value={filtroCategoria}>
        <option value="todos">Todos</option>
        <option value="entrada">Entrada</option>
        <option value="plato_fuerte">Plato fuerte</option>
        <option value="bocadito">Bocadito</option>
      </select>
    </div>

    {#if platosFiltrados.length === 0}
      <p role="status">No hay datos para la categoría seleccionada.</p>
    {:else}
      <ul>
        {#each platosFiltrados as plato}
          <li>
            <strong>{plato.nombre}</strong> — {plato.categoria} —
            ${Number(plato.precio_por_persona).toFixed(2)} por persona
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</section>