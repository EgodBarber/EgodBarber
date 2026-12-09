import { API_URL } from "./config.js";

interface ResultadoRespuesta {
  ok: boolean;
  message?: string;
  error?: string;
}

function esResultadoRespuesta(value: unknown): value is ResultadoRespuesta {
  return typeof value === "object" && value !== null
    && "ok" in value && typeof value.ok === "boolean"
    && (!("message" in value) || typeof value.message === "string")
    && (!("error" in value) || typeof value.error === "string");
}

const elementoMensaje = document.querySelector<HTMLElement>("#resultado");
if (!elementoMensaje) throw new Error("No se encontró el área de respuesta.");
const mensaje: HTMLElement = elementoMensaje;

function mostrarError(texto: string): void {
  mensaje.classList.add("error");
  mensaje.textContent = texto;
}

async function procesarRespuesta(accion: "confirmar" | "cancelar", id: string): Promise<void> {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "respuestaCorreo", accion, id }),
    });
    const data: unknown = await response.json();
    if (!response.ok || !esResultadoRespuesta(data))
      throw new Error("El servidor devolvió una respuesta inválida.");
    if (!data.ok) throw new Error(data.error || "No se pudo actualizar la cita.");

    mensaje.classList.add("ok");
    mensaje.textContent = data.message || "Tu respuesta quedó registrada.";
  } catch (error) {
    mostrarError(error instanceof Error ? error.message : "No se pudo actualizar la cita.");
  }
}

const parametros = new URLSearchParams(window.location.search);
const accion = parametros.get("action");
const id = parametros.get("id");

if (accion !== "confirmar" && accion !== "cancelar")
  mostrarError("El enlace de respuesta no es válido.");
else if (!id)
  mostrarError("El enlace no incluye una cita válida.");
else
  void procesarRespuesta(accion, id);
