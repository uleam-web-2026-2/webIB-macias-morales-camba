import { buscar } from "./dom";
import { leerSesion, pedir } from "./supabase";
import type { Cliente } from "./tipos";

// Solo cosmético, igual que en formulario.ts: la seguridad real es de Supabase.
const ADMINS = ["admin.manabi@example.com "];

function esAdmin(): boolean {
  const sesion = leerSesion();
  return sesion !== null && ADMINS.includes(sesion.correo.toLowerCase());
}

function celda(texto: string): HTMLTableCellElement {
  const td = document.createElement("td");
  td.textContent = texto === "" ? "—" : texto;
  return td;
}

async function pintarClientes(): Promise<void> {
  const seccion = buscar<HTMLElement>("#clientes");
  seccion.hidden = !esAdmin();
  if (!esAdmin()) return;

  const aviso = buscar("#aviso-clientes");
  const cuerpo = buscar("#lista-clientes");
  aviso.textContent = "Cargando clientes…";
  try {
    const clientes = await pedir<Cliente[]>("clientes?select=*&order=nombre.asc");
    cuerpo.textContent = "";
    for (const c of clientes) {
      const fila = document.createElement("tr");
      fila.appendChild(celda(c.nombre));
      fila.appendChild(celda(c.correo));
      fila.appendChild(celda(c.telefono));
      cuerpo.appendChild(fila);
    }
    aviso.textContent = clientes.length === 0 ? "No hay clientes registrados." : "";
  } catch {
    aviso.textContent = "No se pudieron cargar los clientes.";
  }
}

export function iniciarClientes(): void {
  pintarClientes();
  document.addEventListener("sesion-cambio", pintarClientes);
}