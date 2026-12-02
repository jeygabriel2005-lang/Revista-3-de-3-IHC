import type { MetodoPago, Seccion, Servicio, Venta } from "../types/ventas";
import { CLIENTES_RAW, FILAS_RAW } from "./ventasRaw";

export const SECCIONES: Seccion[] = [
  "Bienes y raíces",
  "Directorio",
  "Entrevistas",
  "Mapa",
  "Negocios",
  "Torneos",
  "Turismo",
  "Artesanos",
  "Contacto",
];

export const SERVICIOS: Servicio[] = ["Apartado en negocio", "Micrositio corporativo", "Banner en pantalla de inicio"];

/** Precio unitario de cada servicio (MXN), tal como aparece en el CSV de ventas */
export const PRECIOS: Record<Servicio, number> = {
  "Apartado en negocio": 300,
  "Micrositio corporativo": 2500,
  "Banner en pantalla de inicio": 3000,
};

export const METODOS: MetodoPago[] = ["Tarjeta de Crédito", "Tarjeta de Débito"];

export const CIUDADES: { ciudad: string; estado: string }[] = [
  { ciudad: "Tuxpan", estado: "Veracruz" },
  { ciudad: "Tihuatlán", estado: "Veracruz" },
  { ciudad: "Álamo Temapache", estado: "Veracruz" },
  { ciudad: "Cerro Azul", estado: "Veracruz" },
  { ciudad: "Tampico Alto", estado: "Veracruz" },
  { ciudad: "Poza Rica", estado: "Veracruz" },
  { ciudad: "Papantla", estado: "Veracruz" },
  { ciudad: "Tampico", estado: "Tamaulipas" },
  { ciudad: "Monterrey", estado: "Nuevo León" },
  { ciudad: "Ciudad de México", estado: "CDMX" },
  { ciudad: "Guadalajara", estado: "Jalisco" },
  { ciudad: "Puebla", estado: "Puebla" },
  { ciudad: "Querétaro", estado: "Querétaro" },
  { ciudad: "Toluca", estado: "Estado de México" },
];

export const ESTADOS: string[] = Array.from(new Set(CIUDADES.map((c) => c.estado)));

export const ventas: Venta[] = FILAS_RAW.map(([folio, fecha, cli, sec, ciu, srv, met, cantidad]) => {
  const servicio = SERVICIOS[srv];
  const precioUnitario = PRECIOS[servicio];
  return {
    id: `VTA-${folio}`,
    fecha,
    cliente: CLIENTES_RAW[cli],
    seccion: SECCIONES[sec],
    estado: CIUDADES[ciu].estado,
    ciudad: CIUDADES[ciu].ciudad,
    servicio,
    metodoPago: METODOS[met],
    precioUnitario,
    cantidad,
    total: precioUnitario * cantidad,
  };
});

/** Primer y último día con ventas (los datos van de agosto 2024 a octubre 2026) */
export const FECHA_INICIO = ventas[0].fecha;
export const FECHA_FIN = ventas[ventas.length - 1].fecha;
