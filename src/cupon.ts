// Hito 3 · quien llega por el enlace de la publicación (?ref=tiktok)
// recibe un cupón para su primer pago. Se guarda en este navegador.
const CLAVE_CUPON = 'manabi.cupon'
const CUPON_BIENVENIDA = 'BIENVENIDA10'

export interface Cupon {
  codigo: string
  origen: string
}

export function leerCupon(): Cupon | null {
  const guardado = localStorage.getItem(CLAVE_CUPON)
  if (guardado === null) return null
  try {
    const dato = JSON.parse(guardado)
    if (typeof dato.codigo === 'string' && typeof dato.origen === 'string') {
      return dato
    }
  } catch (error) {
    console.error(error)
  }
  localStorage.removeItem(CLAVE_CUPON)
  return null
}

export function recibirCupon(): Cupon | null {
  const origen = new URLSearchParams(location.search).get('ref')
  if (origen !== null && origen.trim() !== '' && leerCupon() === null) {
    const cupon: Cupon = { codigo: CUPON_BIENVENIDA, origen: origen.trim() }
    localStorage.setItem(CLAVE_CUPON, JSON.stringify(cupon))
  }
  return leerCupon()
}

export function gastarCupon(): void {
  localStorage.removeItem(CLAVE_CUPON)
}