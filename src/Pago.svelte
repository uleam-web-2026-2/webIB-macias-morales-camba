<script lang="ts">
  import { onMount } from "svelte";
  import { gastarCupon, leerCupon } from "./cupon";
  import { cargarModuloPago } from "./moduloPago";

  let {
    monto = 100,
    pedido = "evento-1",
    alPagar,
  }: {
    monto?: number;
    pedido?: string;
    alPagar?: (mensaje: string) => void;
  } = $props();

  let modulo: "cargando" | "listo" | "no-disponible" = $state("cargando");
  let aviso = $state("");
  const cupon = leerCupon();

  onMount(async () => {
    try {
      await cargarModuloPago();
      modulo = "listo";
    } catch (error) {
      console.warn(error);
      modulo = "no-disponible";
    }
  });

  function alCompletar(evento: Event): void {
    const pago = (evento as CustomEvent).detail ?? {};
    if (pago.cupon) gastarCupon();
    const ref = pago.referencia ? ` Referencia ${pago.referencia}.` : "";
    const mensaje = `Pago aprobado para ${pedido}.${ref}`;
    aviso = mensaje;
    alPagar?.(mensaje);
  }

  function alRechazar(): void {
    aviso = "El pago fue rechazado. No se cobró nada.";
  }
</script>

<section aria-labelledby="titulo-pagar">
  <h3 id="titulo-pagar">Pagar el servicio</h3>
  {#if modulo === "cargando"}
    <p role="status">Cargando el pago…</p>
  {:else if modulo === "no-disponible"}
    <p role="status" class="aviso-pago">
      El pago no está disponible ahora. Inténtelo más tarde; no se cobró nada.
    </p>
  {:else}
    <modulo-pago
      {monto}
      {pedido}
      cupon={cupon?.codigo ?? ""}
      onpago-completado={alCompletar}
      onpago-rechazado={alRechazar}
    ></modulo-pago>
  {/if}
  <p role="status">{aviso}</p>
</section>