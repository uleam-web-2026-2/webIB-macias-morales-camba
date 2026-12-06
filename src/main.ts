import { iniciarClientes } from './clientes'
import './app.css'
import { mount } from 'svelte'
import App from './App.svelte'
import { cargarEventos, iniciarFiltro } from './listado'
import { iniciarDetalle } from './detalle'
import { iniciarFormulario } from './formulario'
import { iniciarPanelSesion } from './sesion'
const app = mount(App, {
  target: document.getElementById('app')!,
})

iniciarFiltro()
cargarEventos()
iniciarDetalle()
iniciarFormulario()
iniciarPanelSesion()
iniciarClientes()
// La parte progresiva: si el navegador no tiene service worker, la
// aplicación funciona igual, solo que sin red no abre. Solo en build:
// con npm run dev guardaría copias de un código que cambia a cada rato.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('/sw.js')
}

export default app

