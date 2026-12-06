<section aria-labelledby="titulo-insumos">
  <h2 id="titulo-insumos">Control de insumos</h2>
  <p role="status">Cargando los insumos…</p>
</section>
<script lang="ts">
  import { onMount } from 'svelte'

  type PlatoInsumo = {
    id: number
    nombre: string
    categoria: string
    stock_insumos: number
  }

  let estadoCarga = $state<'cargando' | 'vacio' | 'exito' | 'error'>('cargando')
  let mensajeError = $state('')
  let items = $state<PlatoInsumo[]>([])

  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? ''
  const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

  async function cargarInsumos() {
    estadoCarga = 'cargando'
    mensajeError = ''

    try {
      const respuesta = await fetch(
        `${SUPABASE_URL}/rest/v1/platos_menu?select=id,nombre,categoria,stock_insumos&order=id.asc`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ` + SUPABASE_ANON_KEY
          }
        }
      )

      if (!respuesta.ok) {
        throw new Error(`No se pudo cargar el control de insumos (código ${respuesta.status}).`)
      }

      const datos: PlatoInsumo[] = await respuesta.json()
      items = datos

      if (items.length === 0) {
        estadoCarga = 'vacio'
      } else {
        estadoCarga = 'exito'
      }
    } catch (err) {
      estadoCarga = 'error'
      mensajeError = err instanceof Error ? err.message : 'Error inesperado al cargar insumos.'
    }
  }

  onMount(() => {
    cargarInsumos()
  })
</script>

<section aria-labelledby="titulo-insumos">
  <h2 id="titulo-insumos">Control de insumos</h2>

  {#if estadoCarga === 'cargando'}
    <p role="status">Cargando control de insumos...</p>
  {:else if estadoCarga === 'error'}
    <p role="status" class="mensaje-error">Error: {mensajeError}</p>
    <button type="button" onclick={cargarInsumos}>Reintentar</button>
  {:else if estadoCarga === 'vacio'}
    <p role="status">No hay datos: no hay registros de insumos disponibles.</p>
  {:else}
    <div class="tabla-ancha">
      <table>
        <thead>
          <tr>
            <th scope="col">Plato / Ítem</th>
            <th scope="col">Categoría</th>
            <th scope="col">Stock de insumos</th>
          </tr>
        </thead>
        <tbody>
          {#each items as item}
            <tr>
              <td>{item.nombre}</td>
              <td>{item.categoria}</td>
              <td>{item.stock_insumos}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>