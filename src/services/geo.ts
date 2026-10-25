// services/geo.ts
import { recovenApi } from "./api";
import type {
  GeoJsonFeatureCollection,
  LocalidadesFilters,
  BarriosFilters,
  Localidad,
  Barrio,
  Municipio,
  LocalidadProperties,
  BarrioProperties,
} from "../types/geo";

export async function getLocalidadesGeoJson(
  filters?: LocalidadesFilters
): Promise<GeoJsonFeatureCollection<LocalidadProperties>> {
  const params = new URLSearchParams();
  if (filters?.municipio) params.append("municipio", filters.municipio);
  const query = params.toString();
  return recovenApi.get(`/geo-territorio/localidades${query ? `?${query}` : ""}`);
}

export async function getBarriosGeoJson(
  filters?: BarriosFilters
): Promise<GeoJsonFeatureCollection<BarrioProperties>> {
  const params = new URLSearchParams();
  if (filters?.localidadCod) params.append("localidadCod", filters.localidadCod);
  if (filters?.municipio) params.append("municipio", filters.municipio);
  const url = `/geo-territorio/barrios?${params.toString()}`;
  return recovenApi.get(url);
}

export async function getLocalidadesList(municipio?: Municipio): Promise<Localidad[]> {
  const geojson = await getLocalidadesGeoJson(municipio ? { municipio } : {});
  return geojson.features.map((f) => ({
    id: f.id as number,
    identificador: f.properties.identificador,
    nombre: f.properties.nombre,
    municipio: f.properties.municipio,
  }));
}

export async function getBarriosList(
  localidadCod?: string,
  municipio?: Municipio
): Promise<Barrio[]> {
  const geojson = await getBarriosGeoJson({
    ...(localidadCod ? { localidadCod } : {}),
    ...(municipio ? { municipio } : {}),
  });
  return geojson.features.map((f) => ({
    id: f.id as number,
    identificador: f.properties.identificador,
    nombre_barrio: f.properties.nombre,
    localidadCod: f.properties.localidadCod,
  }));
}
