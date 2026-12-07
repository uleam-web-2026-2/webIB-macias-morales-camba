<script lang="ts">
  import { onMount } from 'svelte'
  import { URL_BASE, CLAVE_PUBLICA } from '../supabase'

  type PlatoInsumo = {
    id: number
    nombre: string
    categoria: string
    stock_insumos: number
  }

  let estadoCarga = $state<'cargando' | 'vacio' | 'exito' | 'error'>('cargando')
  let mensajeError = $state('')
  let items = $state<PlatoInsumo[]>([])

  async function cargarInsumos() {
    estadoCarga = 'cargando'
    mensajeError = ''

    try {
      const respuesta = await fetch(
        `${URL_BASE}/rest/v1/platos_menu?select=id,nombre,categoria,stock_insumos&order=id.asc`,
        {
          headers: {
            apikey: CLAVE_PUBLICA,
            Authorization: `Bearer ${CLAVE_PUBLICA}`
          }
        }
      )

      if (!respuesta.ok) {
        throw new Error(`No se pudo cargar el control de insumos (código ${respuesta.status}).`)
      }

      items = await respuesta.json()
      estadoCarga = items.length === 0 ? 'vacio' : 'exito'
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