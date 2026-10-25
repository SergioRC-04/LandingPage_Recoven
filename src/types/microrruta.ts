// types/microrruta.ts
import type { GeoJsonFeatureCollection, GeoJsonFeature, Municipio } from "./geo";

// ============================================================
// GEOMETRÍA (siempre LineString, EPSG:4326)
// ============================================================
// Reutilizamos GeoJsonPosition de geo.ts; LineStringGeoJson se define aquí
// porque es un subtipo concreto, no un tipo genérico de la capa geo.

export interface LineStringGeoJson {
  type: "LineString";
  // GeoJsonPosition = [number, number] | [number, number, number]
  coordinates: [number, number][] | [number, number, number][];
}

// Estado de la microrruta. El backend devuelve por defecto solo las ACTIVA;
// INACTIVA (todos sus recicladores desvinculados) se oculta salvo que se pida
// explícitamente en el filtro de estado.
export type EstadoMicrorruta = "ACTIVA" | "INACTIVA";

// Independiente del "tipo" (1-8, catálogo cerrado del SUI): cualquiera de esos
// 8 tipos puede hacerse a pie o en camión.
export type ModalidadMicrorruta = "A_PIE" | "CAMION";

// Días de la semana (formato "1-3-5" en diasFrecuencia).
// Fuente: Resolución SSPD 20174000237705-15-16, campo 11 — códigos 1 a 7
// (Lunes a Domingo) más el código 8 "Eventual" para microrrutas sin días fijos.
export const DIAS_SEMANA: { value: number; label: string; full: string }[] = [
  { value: 1, label: "L", full: "Lunes" },
  { value: 2, label: "M", full: "Martes" },
  { value: 3, label: "X", full: "Miércoles" },
  { value: 4, label: "J", full: "Jueves" },
  { value: 5, label: "V", full: "Viernes" },
  { value: 6, label: "S", full: "Sábado" },
  { value: 7, label: "D", full: "Domingo" },
];

export const DIA_EVENTUAL = 8;

// ============================================================
// ENTIDAD (propiedades del GeoJSON feature)
// ============================================================

// Un barrio por el que efectivamente transcurre la microrruta, ya calculado y
// guardado por el backend. localidadCod/localidadNombre viajan junto a cada
// barrio porque así los arma directamente la consulta del backend (LEFT JOIN
// contra localidades).
export interface BarrioDeMicrorruta {
  barrioCod: string;
  barrioNombre: string;
  localidadCod: string | null;
  localidadNombre: string | null;
}

export interface MicrorrutaProperties {
  id: number;
  nombre: string;
  tipo: number;
  fechaOperacion: string;
  dirInicio: string | null;
  horaInicio: string | null;
  dirFin: string | null;
  horaFin: string | null;
  distPavimentada: number;
  distNoPavimentada: number;
  frecuencia: number;
  diasFrecuencia: string;
  estacionTransferencia: number;
  tipoBarrido: number;
  estado: EstadoMicrorruta;
  modalidad: ModalidadMicrorruta;
  // Calculada por el backend (PostGIS ST_Length). Prisma serializa Decimal
  // como string en JSON; se admite también number para defensividad.
  longitudKm?: number | string | null;
  // Barrio(s) donde la microrruta realmente opera, calculados y guardados por
  // el backend.
  barrios: BarrioDeMicrorruta[];
  // Número de macrorruta (8 dígitos) de la localidad donde la ruta cubre la
  // MAYOR parte de su trazo. null si todavía no se ha calculado o la ruta no
  // tiene ningún barrio asignado.
  macrorrutaNumero: string | null;
  // Nombre de esa localidad dominante.
  localidadDominanteNombre: string | null;
}

// ============================================================
// FORMA CRUDA DE GET /microrrutas
// ============================================================
// Confirmado con una respuesta real de Postman: el backend NO devuelve un
// GeoJSON FeatureCollection. Devuelve un array plano de objetos con los
// nombres de columna de Prisma en snake_case (sin mapear a DTO de
// respuesta, a diferencia del módulo de recyclers que sí aplana/mapea).
// La geometría viene anidada en `geojson` por cada item, no como
// feature.geometry de una colección.
//
// Ejemplo real:
// [{"id":6,"nombre":"recoleccion-01","tipo":6,
//   "fecha_operacion":"2026-08-21T00:00:00.000Z",
//   "dir_inicio":"calle 55 # 32-15","hora_inicio":"19:00",
//   "dir_fin":"calle 54 #33","hora_fin":"20:00",
//   "dist_pavimentada":0.5,"dist_no_pavimentada":0,
//   "frecuencia":4,"dias_frecuencia":"1-3-5",
//   "estacion_transferencia":2,"tipo_barrido":1,"estado":"ACTIVA",
//   "macrorruta_numero":"10000003","localidad_dominante_nombre":"Suroccidente",
//   "geojson":{"type":"LineString","coordinates":[[lon,lat],[lon,lat]]},
//   "longitud_calculada_km":"0.29",
//   "barrios":[{"barrioCod":"...","barrioNombre":"...","localidadCod":"...","localidadNombre":"..."}]}]
//
// Nota: a diferencia del resto de columnas de este item (snake_case), el
// array `barrios` ya viene en camelCase — lo arma así el propio
// json_build_object de la consulta SQL del backend, no hace falta
// transformarlo de nuevo en toMicrorrutaFeature().
export interface MicrorrutaApiItem {
  id: number;
  nombre: string;
  tipo: number;
  fecha_operacion: string;
  dir_inicio: string | null;
  hora_inicio: string | null;
  dir_fin: string | null;
  hora_fin: string | null;
  dist_pavimentada: number;
  dist_no_pavimentada: number;
  frecuencia: number;
  dias_frecuencia: string;
  estacion_transferencia: number;
  tipo_barrido: number;
  estado: EstadoMicrorruta;
  modalidad: ModalidadMicrorruta;
  geojson: LineStringGeoJson | null;
  longitud_calculada_km: string | number | null;
  barrios: BarrioDeMicrorruta[];
  macrorruta_numero: string | null;
  localidad_dominante_nombre: string | null;
}

// Reutilizamos los genéricos de geo.ts para evitar duplicar la estructura
// GeoJSON Feature/FeatureCollection.
export type MicrorrutaFeature = GeoJsonFeature<MicrorrutaProperties>;
export type MicrorrutasGeoJson = GeoJsonFeatureCollection<MicrorrutaProperties>;

// ============================================================
// FILTROS
// ============================================================

export interface MicrorrutasFilters {
  localidadCod?: string;
  barrioCod?: string;
  // Número de macrorruta (8 dígitos) — filtra a las rutas cuya localidad
  // dominante (ver MicrorrutaProperties.macrorrutaNumero) sea esa. Es una
  // dimensión de filtro distinta a localidadCod: esa filtra por barrio
  // tocado; esta filtra por dónde cae la MAYOR parte del trazo.
  macrorrutaNumero?: string;
  // "BARRANQUILLA" | "PUERTO_COLOMBIA" — el filtro más amplio de los
  // cuatro, independiente de los demás y combinable con ellos.
  municipio?: Municipio;
  // Por defecto (sin este campo) el backend devuelve solo las ACTIVA.
  // "TODAS" es un valor propio de este filtro (no del estado real de una
  // ruta, que solo puede ser ACTIVA/INACTIVA).
  estado?: EstadoMicrorruta | "TODAS";
  // A pie / en camión — el otro filtro más amplio, igual de independiente
  // de los demás que municipio.
  modalidad?: ModalidadMicrorruta;
}
