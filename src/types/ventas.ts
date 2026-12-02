export type Seccion =
  | "Bienes y raíces"
  | "Directorio"
  | "Entrevistas"
  | "Mapa"
  | "Negocios"
  | "Torneos"
  | "Turismo"
  | "Artesanos"
  | "Contacto";

export type Servicio = "Apartado en negocio" | "Micrositio corporativo" | "Banner en pantalla de inicio";

export type MetodoPago = "Tarjeta de Crédito" | "Tarjeta de Débito";

/** Una venta de un espacio publicitario (una fila del CSV de ventas) */
export interface Venta {
  id: string; // VTA-10001
  fecha: string; // AAAA-MM-DD
  cliente: string;
  seccion: Seccion;
  estado: string;
  ciudad: string;
  servicio: Servicio;
  metodoPago: MetodoPago;
  precioUnitario: number;
  cantidad: number;
  total: number;
}
