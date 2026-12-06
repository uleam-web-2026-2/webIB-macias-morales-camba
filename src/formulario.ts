import { buscar } from "./dom";
import { cargarEventos } from "./listado";
import { crear, ErrorSupabase, leerSesion, pedir } from "./supabase";
import type { Cliente, EventoPedido, TipoEvento } from "./tipos";
import { errorFecha, errorInvitados, errorLugar } from "./validar";

// Solo cosmético: decide qué campo se muestra. La seguridad real son las
// políticas de Supabase. Cambie este correo por el del administrador.
const ADMINS = ["correo-de-judith@gmail.com"];

function esAdmin(): boolean {
  const sesion = leerSesion();
  return sesion !== null && ADMINS.includes(sesion.correo.toLowerCase());
}

const CLAVE_BORRADOR = "manabi.borrador";
const CAMPOS = [
  "nombre_cliente", "cliente", "tipo_evento",
  "fecha_evento", "invitados", "lugar",
];

// Revisa un campo y escribe el aviso junto a él.
function revisar(
  id: string, avisoDelNavegador: string, avisoDelNegocio: string,
): boolean {
  const campo = buscar<HTMLInputElement>("#" + id);
  const aviso = buscar("#" + id + "-error");
  const texto = !campo.checkValidity() ? avisoDelNavegador : avisoDelNegocio;
  aviso.textContent = texto;
  campo.setAttribute("aria-invalid", String(texto !== ""));
  return texto === "";
}

// Llena la lista de clientes (solo la usa el administrador).
async function cargarClientes(): Promise<void> {
  const lista = buscar<HTMLSelectElement>("#cliente");
  try {
    const clientes = await pedir<Cliente[]>("clientes?select=*&order=nombre.asc");
    lista.length = 1;
    for (const c of clientes) {
      const opcion = document.createElement("option");
      opcion.value = String(c.id);
      opcion.textContent = c.nombre;
      lista.appendChild(opcion);
    }
  } catch {
    buscar("#mensaje").textContent =
      "No se pudieron cargar los clientes. Recargue la página.";
  }
}

// Muestra "Ingrese su nombre" o "Elegir cliente" según quién entró.
function aplicarRol(): void {
  const admin = esAdmin();
function aplicarRol(): void {
  const admin = esAdmin();
  buscar<HTMLElement>("#campo-admin").hidden = !admin;
  buscar<HTMLElement>("#campo-cliente").hidden = admin;
  if (admin) {
    cargarClientes();
  }
}
  if (admin) {
    cargarClientes();
  }
}

// Busca la ficha del cliente por su correo; si no existe, la crea.
async function obtenerClienteId(nombre: string, correo: string): Promise<number> {
  const ruta = "clientes?correo=eq." + encodeURIComponent(correo) + "&select=*";
  let filas = await pedir<Cliente[]>(ruta);
  if (filas.length === 0) {
    await crear<Cliente>("clientes", { nombre, correo, telefono: "" });
    filas = await pedir<Cliente[]>(ruta);
  }
  return filas[0].id;
}

// Guarda lo que hay escrito. Solo vive en esta pestaña (sessionStorage).
function guardarBorrador(form: HTMLFormElement): void {
  const datos = new FormData(form);
  const borrador: Record<string, string> = {};
  for (const campo of CAMPOS) {
    borrador[campo] = String(datos.get(campo) ?? "");
  }
  sessionStorage.setItem(CLAVE_BORRADOR, JSON.stringify(borrador));
}

// Lo guardado es texto que cualquiera puede editar: se lee con cuidado.
function recuperarBorrador(form: HTMLFormElement): void {
  const guardado = sessionStorage.getItem(CLAVE_BORRADOR);
  if (guardado === null) return;
  try {
    const borrador = JSON.parse(guardado);
    for (const campo of CAMPOS) {
      const valor = borrador[campo];
      const elemento = form.elements.namedItem(campo);
      if (
        typeof valor === "string" &&
        (elemento instanceof HTMLInputElement ||
          elemento instanceof HTMLSelectElement)
      ) {
        elemento.value = valor;
        if (elemento instanceof HTMLSelectElement && elemento.value !== valor) {
          elemento.selectedIndex = 0;
        }
      }
    }
  } catch (error) {
    console.error(error);
    sessionStorage.removeItem(CLAVE_BORRADOR);
  }
}

export function iniciarFormulario(): void {
  const form = buscar<HTMLFormElement>("#form-nuevo");
  const mensaje = buscar("#mensaje");

  aplicarRol();
  recuperarBorrador(form);
  form.addEventListener("input", () => guardarBorrador(form));
  // sesion.ts avisa cuando alguien entra o sale.
  document.addEventListener("sesion-cambio", aplicarRol);

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const datos = new FormData(form);
    const admin = esAdmin();
    const nombre = String(datos.get("nombre_cliente") ?? "").trim();
    const tipoEvento = String(datos.get("tipo_evento")) as TipoEvento;
    const fechaEvento = String(datos.get("fecha_evento"));
    const invitados = Number(datos.get("invitados"));
    const lugar = String(datos.get("lugar")).trim();

    let valido = true;
    if (admin) {
      if (!revisar("cliente",
        "Error: elija un cliente de la lista.", "")) valido = false;
    } else if (nombre === "") {
      buscar("#nombre-cliente-error").textContent =
        "Error: escriba su nombre. Es obligatorio.";
      buscar("#nombre-cliente").setAttribute("aria-invalid", "true");
      valido = false;
    } else {
      buscar("#nombre-cliente-error").textContent = "";
      buscar("#nombre-cliente").setAttribute("aria-invalid", "false");
    }
    if (!revisar("fecha-evento",
      "Error: elija la fecha del evento. Es obligatoria.",
      errorFecha(fechaEvento))) valido = false;
    if (!revisar("invitados",
      "Error: escriba los invitados con un número entero del 1 al 1000.",
      errorInvitados(invitados))) valido = false;
    if (!revisar("lugar",
      "Error: escriba el lugar de entrega. Es obligatorio.",
      errorLugar(lugar))) valido = false;

    if (!valido) {
      mensaje.textContent = "No se registró. Corrija los campos marcados.";
      buscar<HTMLInputElement>('#form-nuevo [aria-invalid="true"]').focus();
      return;
    }

    try {
      let clienteId: number;
      if (admin) {
        clienteId = Number(datos.get("cliente"));
      } else {
        const sesion = leerSesion();
        if (sesion === null) {
          mensaje.textContent =
            "No se registró: debe iniciar sesión para crear un evento.";
          return;
        }
        clienteId = await obtenerClienteId(nombre, sesion.correo);
      }
      await crear<EventoPedido>("eventos_pedido", {
        cliente_id: clienteId,
        fecha_evento: fechaEvento,
        tipo_evento: tipoEvento,
        numero_invitados: invitados,
        lugar_entrega: lugar,
      });
    } catch (error) {
      if (error instanceof ErrorSupabase &&
        (error.status === 401 || error.status === 403)) {
        mensaje.textContent =
          "No se registró: debe iniciar sesión para crear un evento.";
      } else {
        mensaje.textContent =
          "No se pudo registrar el evento. Revise su conexión e intente de nuevo.";
      }
      return;
    }

    form.reset();
    sessionStorage.removeItem(CLAVE_BORRADOR);
    await cargarEventos();
    mensaje.textContent = "Evento registrado. Ya está en el listado.";
  });
}