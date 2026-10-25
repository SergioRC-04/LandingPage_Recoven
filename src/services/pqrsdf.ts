// services/pqrsdf.ts
import { recovenApi } from "./api";
import type { Pqrsdf, PqrsdfResponse, PqrsdfConsulta, PqrsdfCreatePayload } from "../types/pqrsdf";

/**
 * Radicar una nueva PQRSDF
 */
export async function crearPqrsdf(
  data: Omit<PqrsdfCreatePayload, "urlArchivo">,
  file?: File
): Promise<PqrsdfResponse> {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    const value = data[key as keyof typeof data];
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, String(value));
    }
  });
  if (file) {
    formData.append("file", file);
  }

  const response = await fetch(`${recovenApi.baseUrl}/pqrsdf`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Error al radicar la solicitud");
  }
  return response.json();
}

/**
 * Consultar el estado de un radicado
 */
export async function consultarPqrsdf(payload: PqrsdfConsulta): Promise<Pqrsdf> {
  return recovenApi.post<Pqrsdf>("/pqrsdf/consultar", payload);
}
