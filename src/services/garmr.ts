import type { Analisis, Informe, NuevoInforme } from "../types";
import { post, request } from "./http";
export function listarAnalisis(signal: AbortSignal) {
  const escenario = new URLSearchParams(location.search).get("escenario") ?? "";
  return request<Analisis[]>(
    `/api/analisis?escenario=${encodeURIComponent(escenario)}`,
    { signal },
  );
}
export function leerAnalisis(id: string, signal: AbortSignal) {
  return request<Analisis>(`/api/analisis/${encodeURIComponent(id)}`, {
    signal,
  });
}
export function generarInforme(datos: NuevoInforme) {
  return post<Informe>("/api/informes", datos);
}
export function leerInforme(id: string, signal: AbortSignal) {
  return request<Informe>(`/api/informes/${encodeURIComponent(id)}`, {
    signal,
  });
}
