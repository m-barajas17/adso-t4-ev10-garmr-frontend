export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new Error("No fue posible conectar con el servicio.");
  }
  if (response.status === 404) throw new Error("El registro no existe.");
  if (response.status === 409)
    throw new Error("El registro ya existe o su estado cambió.");
  if (response.status === 400)
    throw new Error("Revisa los datos del formulario.");
  if (!response.ok) throw new Error("No se pudo completar la solicitud.");
  try {
    return (await response.json()) as T;
  } catch {
    throw new Error("La respuesta del servicio no tiene un formato válido.");
  }
}

export function post<T>(path: string, data: object) {
  return request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
