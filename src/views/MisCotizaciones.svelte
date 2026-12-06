<script lang="ts">
  import { onMount } from 'svelte'

  type EventoPedido = {
    id: number
    cliente_id: number
    fecha_evento: string
    tipo_evento: string
    numero_invitados: number
    lugar_entrega: string
    estado: string
    total: number
  }

  let estadoCarga = $state<'cargando' | 'vacio' | 'exito' | 'error'>('cargando')
  let mensajeError = $state('')
  let cotizaciones = $state<EventoPedido[]>([])

  // Ajusta si tu proyecto lee la URL y anon key desde variables de entorno VITE_
  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? ''
  const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

  async function cargarCotizaciones() {
    estadoCarga = 'cargando'
    mensajeError = ''

    try {
      const respuesta = await fetch(
        `${SUPABASE_URL}/rest/v1/eventos_pedido?select=*&order=creado_en.desc`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          }
        }
      )

      if (!respuesta.ok) {
        throw new Error(`No se pudieron cargar las cotizaciones (código ${respuesta.status}).`)
      }

      const datos: EventoPedido[] = await respuesta.json()
      cotizaciones = datos

      if (cotizaciones.length === 0) {
        estadoCarga = 'vacio'
      } else {
        estadoCarga = 'exito'
      }
    } catch (err) {
      estadoCarga = 'error'
      mensajeError = err instanceof Error ? err.message : 'Error inesperado al cargar cotizaciones.'
    }
  }

  onMount(() => {
    cargarCotizaciones()
  })
</script>

<section aria-labelledby="titulo-mis-cotizaciones">
  <h2 id="titulo-mis-cotizaciones">Mis cotizaciones</h2>

  {#if estadoCarga === 'cargando'}
    <p role="status">Cargando sus cotizaciones...</p>
  {:else if estadoCarga === 'error'}
    <p role="status" class="mensaje-error">Error: {mensajeError}</p>
    <button type="button" onclick={cargarCotizaciones}>Reintentar</button>
  {:else if estadoCarga === 'vacio'}
    <p role="status">No hay datos: aún no hay cotizaciones registradas.</p>
  {:else}
    <div class="tabla-ancha">
      <table>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Tipo de evento</th>
            <th scope="col">Fecha</th>
            <th scope="col">Invitados</th>
            <th scope="col">Lugar</th>
            <th scope="col">Estado</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {#each cotizaciones as item}
            <tr>
              <td>{item.id}</td>
              <td>{item.tipo_evento}</td>
              <td>{item.fecha_evento}</td>
              <td>{item.numero_invitados}</td>
              <td>{item.lugar_entrega}</td>
              <td>{item.estado}</td>
              <td>${Number(item.total).toFixed(2)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>