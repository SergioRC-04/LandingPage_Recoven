// services/microrutas.ts
//
// Solo lo que necesita el mapa de cobertura (MapaServicios.tsx).
import { recovenApi } from "./api";
import type {
  MicrorrutasGeoJson,
  MicrorrutaFeature,
  MicrorrutasFilters,
  MicrorrutaProperties,
  MicrorrutaApiItem,
} from "../types/microrruta";

/**
 * Lista las microrrutas y las adapta a un GeoJSON FeatureCollection en
 * EPSG:4326 (con longitud calculada en km y los barrios donde opera cada
 * una, ya resueltos por el backend), que es la forma que consume el mapa.
 * Admite filtro por barrioCod y/o localidadCod.
 *
 * Endpoint: GET /microrrutas (público, sin autenticación)
 *
 * ⚠️ El backend NO devuelve un FeatureCollection: devuelve un array plano,
 * con los nombres de columna de Prisma en snake_case (fecha_operacion,
 * dir_inicio, dist_pavimentada, etc.) y la geometría anidada en `geojson`
 * por cada item — confirmado con una respuesta real. La adaptación a
 * FeatureCollection + camelCase ocurre en `toMicrorrutaFeature` de este
 * archivo, para que el resto de la app no tenga que conocer esta forma.
 */
export async function getMicrorrutas(filters?: MicrorrutasFilters): Promise<MicrorrutasGeoJson> {
  const params = new URLSearchParams();
  if (filters?.localidadCod) params.append("localidadCod", filters.localidadCod);
  if (filters?.barrioCod) params.append("barrioCod", filters.barrioCod);
  if (filters?.macrorrutaNumero) params.append("macrorrutaNumero", filters.macrorrutaNumero);
  if (filters?.municipio) params.append("municipio", filters.municipio);
  if (filters?.estado) params.append("estado", filters.estado);
  if (filters?.modalidad) params.append("modalidad", filters.modalidad);
  const query = params.toString();
  const raw = await recovenApi.get<unknown>(`/microrrutas${query ? `?${query}` : ""}`);
  return normalizeMicrorrutasGeoJson(raw);
}

function normalizeMicrorrutasGeoJson(raw: unknown): MicrorrutasGeoJson {
  // Forma nueva confirmada: array plano de MicrorrutaApiItem (snake_case).
  if (Array.isArray(raw)) {
    const features: MicrorrutaFeature[] = [];
    for (const item of raw as MicrorrutaApiItem[]) {
      const feature = toMicrorrutaFeature(item);
      if (feature) features.push(feature);
    }
    return { type: "FeatureCollection", features };
  }

  // Por si el backend cambia en el futuro y sí empieza a responder un
  // FeatureCollection real, lo aceptamos tal cual sin necesidad de tocar
  // este archivo de nuevo.
  if (raw && typeof raw === "object" && Array.isArray((raw as { features?: unknown }).features)) {
    return raw as MicrorrutasGeoJson;
  }

  console.warn(
    "[microrrutas] GET /microrrutas devolvió una forma no reconocida " +
      "(ni array plano ni FeatureCollection). Se usa una colección vacía " +
      "como respaldo. Respuesta recibida:",
    raw
  );
  return { type: "FeatureCollection", features: [] };
}

/**
 * Adapta un item crudo del backend (snake_case, geometría anidada) a un
 * GeoJSON Feature con propiedades en camelCase. Si al item le falta una
 * geometría válida se descarta (con un warning) en vez de romper el mapa.
 */
function toMicrorrutaFeature(item: MicrorrutaApiItem): MicrorrutaFeature | null {
  if (!item.geojson || item.geojson.type !== "LineString") {
    console.warn(
      `[microrrutas] La microrruta "${item.nombre}" (id ${item.id}) no tiene una geometría ` +
        "LineString válida y se omite del mapa/tabla.",
      item
    );
    return null;
  }

  const properties: MicrorrutaProperties = {
    id: item.id,
    nombre: item.nombre,
    tipo: item.tipo,
    fechaOperacion: item.fecha_operacion,
    dirInicio: item.dir_inicio,
    horaInicio: item.hora_inicio,
    dirFin: item.dir_fin,
    horaFin: item.hora_fin,
    distPavimentada: item.dist_pavimentada,
    distNoPavimentada: item.dist_no_pavimentada,
    frecuencia: item.frecuencia,
    diasFrecuencia: item.dias_frecuencia,
    estacionTransferencia: item.estacion_transferencia,
    tipoBarrido: item.tipo_barrido,
    estado: item.estado,
    modalidad: item.modalidad,
    longitudKm: item.longitud_calculada_km,
    // Ya viene en camelCase desde el backend (json_build_object en la
    // consulta) — no hace falta transformar nada aquí.
    barrios: item.barrios ?? [],
    macrorrutaNumero: item.macrorruta_numero ?? null,
    localidadDominanteNombre: item.localidad_dominante_nombre ?? null,
  };

  return {
    type: "Feature",
    id: item.id,
    geometry: item.geojson,
    properties,
  };
}
