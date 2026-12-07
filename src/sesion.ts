import { buscar } from "./dom";
import { CLAVE_PUBLICA, URL_BASE, guardarSesion, leerSesion } from "./supabase";

function mostrarConSesion(correo: string): void {
  buscar<HTMLFormElement>("#form-sesion").hidden = true;
  buscar<HTMLFormElement>("#form-registro").hidden = true;
  buscar<HTMLButtonElement>("#cerrar-sesion").hidden = false;
  buscar("#estado-sesion").textContent = "Sesión iniciada como " + correo + ".";
  document.body.classList.add("con-sesion");
  document.dispatchEvent(new Event("sesion-cambio"));
}


// Olvida el token y deja la pantalla como sin sesión.
export function terminarSesion(mensaje: string): void {
  guardarSesion(null);
  buscar<HTMLFormElement>("#form-sesion").hidden = false;
  buscar<HTMLFormElement>("#form-registro").hidden = true;
  buscar<HTMLButtonElement>("#cerrar-sesion").hidden = true;
  buscar("#estado-sesion").textContent = mensaje;
  document.body.classList.remove("con-sesion");
  document.dispatchEvent(new Event("sesion-cambio"));
}


// Pide el token a Supabase. Devuelve false si el correo o la contraseña no sirven.
async function iniciarSesion(email: string, password: string): Promise<boolean> {
  const respuesta = await fetch(`${URL_BASE}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: CLAVE_PUBLICA, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!respuesta.ok) {
    return false;
  }
  const sesion = await respuesta.json();
  guardarSesion({ token: sesion.access_token, correo: sesion.user.email });
  return true;
}

// Crea la cuenta. Devuelve un mensaje para mostrar a la persona.
async function registrar(email: string, password: string): Promise<string> {
  const respuesta = await fetch(`${URL_BASE}/auth/v1/signup`, {
    method: "POST",
    headers: { apikey: CLAVE_PUBLICA, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!respuesta.ok) {
    return "No se pudo crear la cuenta. Revise el correo y use 6 caracteres o más.";
  }
  const datos = await respuesta.json();
  if (datos.access_token) {
    guardarSesion({ token: datos.access_token, correo: datos.user.email });
    mostrarConSesion(datos.user.email);
    return "Cuenta creada. Bienvenida.";
  }
  return "Cuenta creada. Revise su correo para confirmarla.";
}

export function iniciarPanelSesion(): void {
  const form = buscar<HTMLFormElement>("#form-sesion");
  const formRegistro = buscar<HTMLFormElement>("#form-registro");
  const cerrar = buscar<HTMLButtonElement>("#cerrar-sesion");
  const estado = buscar("#estado-sesion");
  const alternar = buscar<HTMLButtonElement>("#alternar");
  const textoCambio = buscar("#texto-cambio");

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const datos = new FormData(form);
    const correo = String(datos.get("correo")).trim();
    const clave = String(datos.get("clave"));
    if (correo === "" || clave === "") {
      estado.textContent = "Escriba su correo y su contraseña.";
      return;
    }
    try {
      const entro = await iniciarSesion(correo, clave);
      if (!entro) {
        estado.textContent = "Correo o contraseña incorrectos.";
        return;
      }
      form.reset();
      mostrarConSesion(correo);
      cerrar.focus();
    } catch {
      estado.textContent = "No se pudo iniciar sesión. Revise su conexión.";
    }
  });

  alternar.addEventListener("click", () => {
    const mostrarRegistro = formRegistro.hidden;
    formRegistro.hidden = !mostrarRegistro;
    form.hidden = mostrarRegistro;
    textoCambio.textContent = mostrarRegistro ? "¿Ya tienes cuenta?" : "¿No tienes cuenta?";
    alternar.textContent = mostrarRegistro ? "Inicia sesión" : "Regístrate aquí";
    estado.textContent = "";
  });

  formRegistro.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formRegistro);
    const correo = String(datos.get("correo")).trim();
    const clave = String(datos.get("clave"));
    if (correo === "" || clave.length < 6) {
      estado.textContent = "Escriba un correo y una contraseña de 6 caracteres o más.";
      return;
    }
    try {
      estado.textContent = await registrar(correo, clave);
      formRegistro.reset();
    } catch {
      estado.textContent = "No se pudo crear la cuenta. Revise su conexión.";
    }
  });

  // Al abrir la página: si había una sesión guardada, la pantalla la refleja.
  const guardada = leerSesion();
  if (guardada !== null) {
    mostrarConSesion(guardada.correo);
  }

  cerrar.addEventListener("click", () => {
    terminarSesion("Sin sesión iniciada.");
    buscar<HTMLInputElement>("#correo-sesion").focus();
  });
}