<script lang="ts">
  import { CLAVE_PUBLICA, URL_BASE } from '../supabase'
  import { leerCupon } from '../cupon'

  let correo = $state('')
  let clave = $state('')
  let aceptaContacto = $state(false)
  let errorCorreo = $state('')
  let errorClave = $state('')
  let mensaje = $state('')
  let enviando = $state(false)

  async function registrar(evento: SubmitEvent) {
    evento.preventDefault()
    errorCorreo = ''
    errorClave = ''
    mensaje = ''
    if (!correo.includes('@')) {
      errorCorreo = 'Escriba un correo válido, por ejemplo nombre@correo.com.'
    }
    if (clave.length < 8) {
      errorClave = 'La contraseña debe tener al menos 8 caracteres.'
    }
    if (errorCorreo !== '' || errorClave !== '') return

    enviando = true
    const cupon = leerCupon()
    const origen = cupon?.origen ?? 'directo'
    try {
      const respuesta = await fetch(`${URL_BASE}/auth/v1/signup`, {
        method: 'POST',
        headers: { apikey: CLAVE_PUBLICA, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: correo.trim(),
          password: clave,
          data: { origen, acepta_contacto: aceptaContacto },
        }),
      })
      if (!respuesta.ok) {
        mensaje = 'No pudimos crear su cuenta. Revise los datos o pruebe más tarde.'
        return
      }
      // Recorrido de la persona: no impide el registro si falla.
      await fetch(`${URL_BASE}/rest/v1/embudo`, {
        method: 'POST',
        headers: {
          apikey: CLAVE_PUBLICA,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          correo: correo.trim(),
          origen,
          llego_en: cupon?.llego_en ?? new Date().toISOString(),
        }),
      }).catch(() => {})
      mensaje = 'Le enviamos un correo para confirmar su cuenta. Ábralo y siga el enlace antes de iniciar sesión.'
      correo = ''
      clave = ''
    } catch {
      mensaje = 'No pudimos conectarnos. Revise su conexión e intente de nuevo.'
    } finally {
      enviando = false
    }
  }
</script>

<section aria-labelledby="titulo-registro">
  <h2 id="titulo-registro">Crear cuenta</h2>
  <form onsubmit={registrar} novalidate>
    <label for="correo-registro">Correo</label>
    <input
      id="correo-registro"
      type="email"
      bind:value={correo}
      aria-invalid={errorCorreo !== ''}
      aria-describedby="error-correo-registro"
      required
    />
    <p id="error-correo-registro" role="alert">{errorCorreo}</p>

    <label for="clave-registro">Contraseña (mínimo 8 caracteres)</label>
    <input
      id="clave-registro"
      type="password"
      bind:value={clave}
      aria-invalid={errorClave !== ''}
      aria-describedby="error-clave-registro"
      required
    />
    <p id="error-clave-registro" role="alert">{errorClave}</p>

    <label>
      <input type="checkbox" bind:checked={aceptaContacto} />
      ¿Podemos escribirte para una pregunta corta sobre tu experiencia? (opcional)
    </label>

    <p>Al crear su cuenta acepta el <a href="#/privacidad">aviso de privacidad</a>.</p>
    <button type="submit" disabled={enviando}>Crear cuenta</button>
  </form>
  <p role="status">{mensaje}</p>
</section>