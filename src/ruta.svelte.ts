export const ruta = $state({ hash: window.location.hash })

window.addEventListener('hashchange', () => {
  ruta.hash = window.location.hash
})

export function vistaActual(hash: string): string {
  const nombre = hash.replace(/^#\/?/, '').split('/')[0]
  return nombre === '' ? 'eventos' : nombre
}