import { recovenApi } from "./api";
import { type Metric } from "../types/metric";

/**
 * Obtiene las métricas operacionales de las bodegas.
 */
export async function fetchMetrics(): Promise<Metric[]> {
  return recovenApi.get<Metric[]>("/metrics");
}

/**
 * Descarga el reporte histórico en PDF.
 */
export async function downloadMetricsPDF(): Promise<Blob> {
  return recovenApi.getBlob("/metrics/export_pdf");
}
