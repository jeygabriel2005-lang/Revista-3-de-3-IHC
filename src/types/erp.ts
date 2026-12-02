import type { Seccion, Servicio } from "./ventas";

export type EstatusEspacio = "Disponible" | "Apartado" | "Ocupado";

/** Un espacio publicitario del catálogo: un servicio dentro de una sección */
export interface Espacio {
  id: string;
  nombre: string;
  seccion: Seccion;
  servicio: Servicio;
  precio: number;
  estatus: EstatusEspacio;
}

/** Cliente (anunciante) calculado a partir de las ventas */
export interface ClienteResumen {
  nombre: string;
  ciudad: string;
  estado: string;
  compras: number;
  total: number;
  ultimaCompra: string; // AAAA-MM-DD
  seccionPrincipal: Seccion;
  servicioPrincipal: Servicio;
}
