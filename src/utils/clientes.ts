import type { ClienteResumen } from "../types/erp";
import type { Venta } from "../types/ventas";

/** Moda de una lista de textos (el valor que más se repite) */
function masFrecuente<T extends string>(lista: T[]): T {
  const cuenta = new Map<T, number>();
  for (const x of lista) cuenta.set(x, (cuenta.get(x) ?? 0) + 1);
  return Array.from(cuenta.entries()).sort((a, b) => b[1] - a[1])[0][0];
}

/** Convierte las ventas en una ficha por cliente (anunciante) */
export function resumenClientes(ventas: Venta[]): ClienteResumen[] {
  const mapa = new Map<string, Venta[]>();
  for (const v of ventas) {
    const l = mapa.get(v.cliente) ?? [];
    l.push(v);
    mapa.set(v.cliente, l);
  }
  return Array.from(mapa.entries())
    .map(([nombre, l]) => ({
      nombre,
      ciudad: masFrecuente(l.map((v) => v.ciudad)),
      estado: masFrecuente(l.map((v) => v.estado)),
      compras: l.length,
      total: l.reduce((s, v) => s + v.total, 0),
      ultimaCompra: l.reduce((m, v) => (v.fecha > m ? v.fecha : m), l[0].fecha),
      seccionPrincipal: masFrecuente(l.map((v) => v.seccion)),
      servicioPrincipal: masFrecuente(l.map((v) => v.servicio)),
    }))
    .sort((a, b) => b.total - a.total);
}
