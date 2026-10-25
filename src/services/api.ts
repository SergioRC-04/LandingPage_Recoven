const BASE_URL = import.meta.env.VITE_API_URL as string;

async function handleResponse<T>(response: Response, returnBlob: false): Promise<T>;
async function handleResponse(response: Response, returnBlob: true): Promise<Blob>;
async function handleResponse(response: Response, returnBlob: boolean): Promise<unknown> {
  if (!response.ok) {
    let errorMsg = `HTTP Error ${response.status}`;
    try {
      const errorData = (await response.json()) as {
        message?: string | string[];
      };
      // El ValidationPipe de NestJS devuelve un arreglo cuando hay varios
      // errores de validación a la vez (uno por campo), y un string simple
      // cuando es un solo error de negocio. Antes se asumía siempre string,
      // así que un arreglo terminaba coercionado por Error() y unido con
      // comas sin espacio ("mensaje uno,mensaje dos").
      if (Array.isArray(errorData.message)) {
        errorMsg = errorData.message.join(". ");
      } else if (errorData.message) {
        errorMsg = errorData.message;
      }
    } catch {
      // ignore
    }
    throw new Error(errorMsg);
  }
  return returnBlob ? await response.blob() : await response.json();
}

export const recovenApi = {
  baseUrl: BASE_URL,

  async post<T = unknown>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse<T>(response, false);
  },

  async get<T = unknown>(endpoint: string): Promise<T> {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    return handleResponse<T>(response, false);
  },

  async getBlob(endpoint: string): Promise<Blob> {
    const response = await fetch(`${BASE_URL}${endpoint}`, { method: "GET" });
    return handleResponse(response, true);
  },
};
