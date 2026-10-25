// Objeto de contexto separado del componente Provider (PreselectContext.tsx)
// a propósito: un archivo que exporta un componente junto con algo que no lo
// es (como este Context) rompe el Fast Refresh de Vite en desarrollo.
import { createContext } from "react";

export interface PreselectContextType {
  servicio: string;
  especialidad: string;
  setPreselect: (servicio?: string, especialidad?: string) => void;
}

export const PreselectContext = createContext<PreselectContextType | undefined>(undefined);
