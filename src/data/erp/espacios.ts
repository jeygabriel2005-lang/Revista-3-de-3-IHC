import type { Espacio, EstatusEspacio } from "../../types/erp";
import { FECHA_FIN, PRECIOS, SECCIONES, SERVICIOS, ventas } from "../ventas";
import { sumarDias } from "../../utils/crm";

/**
 * Catálogo inicial: un espacio por cada servicio en cada sección (9 × 3 = 27).
 * El estatus inicial sale de las ventas de los últimos 45 días:
 * 3 o más → Ocupado, 1 o 2 → Apartado, ninguna → Disponible.
 * Después puedes cambiarlo a mano desde "Espacios".
 */
const desde = sumarDias(FECHA_FIN, -44);

export const espaciosIniciales: Espacio[] = SECCIONES.flatMap((seccion, i) =>
  SERVICIOS.map((servicio, j) => {
    const recientes = ventas.filter((v) => v.fecha >= desde && v.seccion === seccion && v.servicio === servicio).length;
    const estatus: EstatusEspacio = recientes >= 3 ? "Ocupado" : recientes >= 1 ? "Apartado" : "Disponible";
    return {
      id: `E-${String(i * SERVICIOS.length + j + 1).padStart(3, "0")}`,
      nombre: `${servicio} · ${seccion}`,
      seccion,
      servicio,
      precio: PRECIOS[servicio],
      estatus,
    };
  }),
);
