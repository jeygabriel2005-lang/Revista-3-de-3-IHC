import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Espacio } from "../../types/erp";
import { espaciosIniciales } from "../../data/erp/espacios";

interface Toast {
  id: number;
  mensaje: string;
  tipo: "exito" | "error";
}

interface ErpCtx {
  espacios: Espacio[];
  agregarEspacio: (e: Espacio) => void;
  actualizarEspacio: (id: string, cambios: Partial<Espacio>) => void;
  eliminarEspacio: (id: string) => void;
  restablecer: () => void;
  toast: Toast | null;
  notificar: (mensaje: string, tipo?: Toast["tipo"]) => void;
}

const Contexto = createContext<ErpCtx | null>(null);

export const useErp = (): ErpCtx => {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useErp debe usarse dentro de <ErpProvider>");
  return ctx;
};

// v2: cambió el modelo de datos (antes eran bienes raíces), así se ignoran los datos viejos del navegador
const CLAVE = "tuxpan-erp-v2:espacios";

function cargar(): Espacio[] {
  try {
    const raw = localStorage.getItem(CLAVE);
    return raw ? (JSON.parse(raw) as Espacio[]) : espaciosIniciales;
  } catch {
    return espaciosIniciales;
  }
}

export function ErpProvider({ children }: { children: ReactNode }) {
  const [espacios, setEspacios] = useState<Espacio[]>(cargar);
  const [toast, setToast] = useState<Toast | null>(null);

  // Persistencia simple (no hay base de datos, solo el navegador)
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(espacios));
    } catch {
      /* sin almacenamiento disponible: se ignora */
    }
  }, [espacios]);

  const notificar = useCallback((mensaje: string, tipo: Toast["tipo"] = "exito") => {
    const id = Date.now();
    setToast({ id, mensaje, tipo });
    window.setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 3500);
  }, []);

  const agregarEspacio = (e: Espacio) => {
    setEspacios((p) => [e, ...p]);
    notificar(`Espacio "${e.nombre}" agregado correctamente`);
  };

  const actualizarEspacio = (id: string, cambios: Partial<Espacio>) => {
    setEspacios((p) => p.map((x) => (x.id === id ? { ...x, ...cambios } : x)));
    notificar("Cambios guardados");
  };

  const eliminarEspacio = (id: string) => {
    setEspacios((p) => p.filter((x) => x.id !== id));
    notificar("Espacio eliminado");
  };

  const restablecer = () => {
    setEspacios(espaciosIniciales);
    notificar("Espacios restablecidos al catálogo inicial");
  };

  return (
    <Contexto.Provider value={{ espacios, agregarEspacio, actualizarEspacio, eliminarEspacio, restablecer, toast, notificar }}>
      {children}
    </Contexto.Provider>
  );
}
