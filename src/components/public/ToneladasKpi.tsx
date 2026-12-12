import { useEffect, useState } from "react";
import { FaRecycle } from "react-icons/fa";
import { fetchMetrics } from "../../services/metrics";

type Acumulado = {
  toneladas: number;
  desde: number;
};

/**
 * KPI del hero: toneladas aprovechadas de todas las sedes, meses y años.
 * Si la API falla o no hay datos, no muestra nada.
 */
export default function ToneladasKpi() {
  // undefined: cargando · null: sin dato que mostrar
  const [acumulado, setAcumulado] = useState<Acumulado | null | undefined>(undefined);

  useEffect(() => {
    const loadData = async () => {
      try {
        const metrics = await fetchMetrics();
        const toneladas = metrics.reduce((suma, m) => suma + m.aprovechamiento, 0);
        setAcumulado(
          toneladas > 0 ? { toneladas, desde: Math.min(...metrics.map((m) => m.year)) } : null
        );
      } catch (err) {
        setAcumulado(null);
        console.error(err);
      }
    };
    loadData();
  }, []);

  if (acumulado === null) return null;

  return (
    // Mientras carga ocupa su espacio sin verse, para que el hero no salte
    <div
      className={`w-full rounded-2xl border border-white/20 bg-white/10 p-6 text-center text-white shadow-lg backdrop-blur-sm transition-opacity duration-700 sm:w-auto sm:min-w-72 lg:mx-auto lg:shrink-0 ${
        acumulado ? "opacity-100" : "invisible opacity-0"
      }`}
    >
      <FaRecycle className="text-accent mx-auto text-3xl" />
      <p className="text-accent mt-3 text-5xl font-extrabold">
        {acumulado?.toneladas.toLocaleString("es-CO", {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3,
        }) ?? "0"}
      </p>
      <p className="mt-2 font-bold">Toneladas aprovechadas</p>
      <p className="text-sm text-gray-200">Acumulado desde {acumulado?.desde}</p>
    </div>
  );
}
