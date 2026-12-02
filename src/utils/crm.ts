import type { Venta } from "../types/ventas";

/* ---------- Fechas (todo en UTC para evitar errores de zona horaria) ---------- */

const aUTC = (iso: string): number => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export const sumarDias = (iso: string, n: number): string =>
  new Date(aUTC(iso) + n * 86400000).toISOString().slice(0, 10);

export const diasEntre = (a: string, b: string): number =>
  Math.round((aUTC(b) - aUTC(a)) / 86400000);

export const listarDias = (desde: string, hasta: string): string[] => {
  const total = diasEntre(desde, hasta);
  const salida: string[] = [];
  for (let i = 0; i <= total; i++) salida.push(sumarDias(desde, i));
  return salida;
};

const fmt = (iso: string, opciones: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat("es-MX", { ...opciones, timeZone: "UTC" }).format(new Date(aUTC(iso)));

/** "12 oct" */
export const fechaCorta = (iso: string): string =>
  fmt(iso, { day: "numeric", month: "short" }).replace(".", "");

/** "12 oct 2026" */
export const fechaMedia = (iso: string): string =>
  fmt(iso, { day: "numeric", month: "short", year: "numeric" }).replace(".", "");

/** "lunes, 12 de octubre de 2026" */
export const fechaLarga = (iso: string): string =>
  fmt(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** "oct 2026" */
export const mesCorto = (iso: string): string =>
  fmt(iso, { month: "short", year: "numeric" }).replace(".", "");

/** "octubre de 2026" */
export const mesLargo = (iso: string): string => fmt(iso, { month: "long", year: "numeric" });

/* ---------- Cálculos ---------- */

export const enRango = (ventas: Venta[], desde: string, hasta: string): Venta[] =>
  ventas.filter((v) => v.fecha >= desde && v.fecha <= hasta);

export const sumar = (ventas: Venta[]): number => ventas.reduce((s, v) => s + v.total, 0);

/** Un punto de la gráfica: un día, o un mes completo cuando el periodo es largo */
export interface Punto {
  clave: string; // AAAA-MM-DD (día) o AAAA-MM (mes)
  fecha: string; // primer día del punto
  etiqueta: string; // texto corto para el eje
  etiquetaLarga: string; // texto para el tooltip
  total: number;
  ventas: Venta[];
}

/** Periodos de más de 92 días se agrupan por mes para que la gráfica se lea bien */
export const LIMITE_DIARIO = 92;

export const porPeriodo = (ventas: Venta[], desde: string, hasta: string): { puntos: Punto[]; agrupado: "dia" | "mes" } => {
  const lista = enRango(ventas, desde, hasta);

  if (diasEntre(desde, hasta) + 1 <= LIMITE_DIARIO) {
    const mapa = new Map<string, Venta[]>();
    for (const v of lista) {
      const l = mapa.get(v.fecha) ?? [];
      l.push(v);
      mapa.set(v.fecha, l);
    }
    const puntos = listarDias(desde, hasta).map((fecha) => {
      const l = mapa.get(fecha) ?? [];
      return { clave: fecha, fecha, etiqueta: fechaCorta(fecha), etiquetaLarga: fechaLarga(fecha), total: sumar(l), ventas: l };
    });
    return { puntos, agrupado: "dia" };
  }

  // Agrupado por mes (incluye los meses sin ventas)
  const mapa = new Map<string, Venta[]>();
  for (const v of lista) {
    const k = v.fecha.slice(0, 7);
    const l = mapa.get(k) ?? [];
    l.push(v);
    mapa.set(k, l);
  }
  const puntos: Punto[] = [];
  let [y, m] = desde.slice(0, 7).split("-").map(Number);
  const [yf, mf] = hasta.slice(0, 7).split("-").map(Number);
  while (y < yf || (y === yf && m <= mf)) {
    const clave = `${y}-${String(m).padStart(2, "0")}`;
    const fecha = `${clave}-01`;
    const l = mapa.get(clave) ?? [];
    puntos.push({ clave, fecha, etiqueta: mesCorto(fecha), etiquetaLarga: mesLargo(fecha), total: sumar(l), ventas: l });
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return { puntos, agrupado: "mes" };
};

/** Variación porcentual; null si no hay base para comparar */
export const variacion = (actual: number, previo: number): number | null =>
  previo === 0 ? null : ((actual - previo) / previo) * 100;

export const formatoPorcentaje = (n: number): string =>
  `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(1)} %`;

export interface Grupo<T extends string> {
  clave: T;
  ventas: number;
  unidades: number;
  total: number;
}

/** Agrupa ventas por un campo (sección, servicio, ciudad, método de pago…) */
export function agrupar<T extends string>(ventas: Venta[], claves: T[], campo: (v: Venta) => string): Grupo<T>[] {
  return claves.map((clave) => {
    const l = ventas.filter((v) => campo(v) === clave);
    return { clave, ventas: l.length, unidades: l.reduce((s, v) => s + v.cantidad, 0), total: sumar(l) };
  });
}

/** Máximo "redondo" para el eje Y (4 intervalos limpios) */
export const maximoLimpio = (v: number): number => {
  if (v <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const pasos = [1, 2, 4, 6, 8, 10];
  const nf = pasos.find((p) => f <= p) ?? 10;
  return nf * exp;
};
