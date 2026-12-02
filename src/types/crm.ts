import type { Seccion, Servicio } from "./ventas";

export type EtapaPipeline = "Prospecto" | "Contactado" | "Propuesta" | "Negociación" | "Cerrado";

export interface Contacto {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  ciudad: string;
  servicio: Servicio;
  seccion: Seccion;
  origen: string;
  etapa: EtapaPipeline;
  valorEstimado: number;
  ultimoContacto: string; // AAAA-MM-DD
}
