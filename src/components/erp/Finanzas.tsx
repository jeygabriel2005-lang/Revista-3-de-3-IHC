import { useMemo, useState } from "react";
import { METODOS, ventas, FECHA_FIN } from "../../data/ventas";
import { agrupar, fechaMedia, porPeriodo, sumarDias } from "../../utils/crm";
import { formatoMXN } from "../../utils/formato";
import type { MetodoPago } from "../../types/ventas";

const POR_PAGINA = 20;

export default function Finanzas() {
  const [metodo, setMetodo] = useState<"Todos" | MetodoPago>("Todos");
  const [q, setQ] = useState("");
  const [pagina, setPagina] = useState(0);

  const total = ventas.reduce((s, v) => s + v.total, 0);
  const ticket = total / ventas.length;
  const metodos = agrupar(ventas, METODOS, (v) => v.metodoPago);

  // Ingresos de los últimos 12 meses con datos
  const meses = useMemo(() => {
    const desde = sumarDias(FECHA_FIN, -365).slice(0, 7) + "-01";
    return porPeriodo(ventas, desde, FECHA_FIN).puntos.slice(-12);
  }, []);
  const maxMes = Math.max(...meses.map((m) => m.total), 1);

  const filtradas = useMemo(() => {
    const t = q.trim().toLowerCase();
    return ventas
      .filter(
        (v) =>
          (metodo === "Todos" || v.metodoPago === metodo) &&
          (!t || `${v.id} ${v.cliente} ${v.seccion} ${v.servicio} ${v.ciudad}`.toLowerCase().includes(t)),
      )
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id));
  }, [metodo, q]);

  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const actual = Math.min(pagina, paginas - 1);
  const visibles = filtradas.slice(actual * POR_PAGINA, (actual + 1) * POR_PAGINA);
  const totalFiltrado = filtradas.reduce((s, v) => s + v.total, 0);

  return (
    <>
      <div className="erp-titulo">
        <h1>Finanzas</h1>
        <p>Cobros de los espacios vendidos, por mes y por método de pago.</p>
      </div>

      <section className="erp-kpis tres" aria-label="Resumen de cobranza">
        <article className="erp-card erp-kpi">
          <span className="erp-label">Cobrado</span>
          <strong>{formatoMXN(total)}</strong>
          <span className="erp-nota">{ventas.length} ventas</span>
        </article>
        <article className="erp-card erp-kpi">
          <span className="erp-label">Ticket promedio</span>
          <strong>{formatoMXN(ticket)}</strong>
          <span className="erp-nota">Ingreso por venta</span>
        </article>
        <article className="erp-card erp-kpi">
          <span className="erp-label">Método de pago</span>
          {metodos.map((m) => (
            <span key={m.clave} className="erp-nota">
              {m.clave}: <strong>{((m.total / total) * 100).toFixed(0)} %</strong> · {formatoMXN(m.total)}
            </span>
          ))}
        </article>
      </section>

      <section className="erp-card" aria-labelledby="h-meses">
        <h2 id="h-meses">Ingresos de los últimos 12 meses</h2>
        <div className="erp-barras" role="img" aria-label="Gráfica de barras con los ingresos de cada mes">
          {meses.map((m) => (
            <div key={m.clave} className="erp-barra-fila">
              <span className="erp-barra-etiqueta">{m.etiqueta}</span>
              <div className="erp-barra-pista">
                <div className="erp-barra" style={{ width: `${(m.total / maxMes) * 100}%` }} />
              </div>
              <span className="erp-barra-valor">{formatoMXN(m.total)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="erp-card" aria-label="Tabla de cobros">
        <div className="erp-filtros">
          <div className="erp-campo erp-busqueda">
            <label htmlFor="p-buscar">Buscar</label>
            <input
              id="p-buscar"
              type="search"
              placeholder="Folio, cliente, sección, servicio o ciudad…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPagina(0);
              }}
            />
          </div>
          <div className="erp-chips" role="group" aria-label="Filtrar por método de pago">
            {(["Todos", ...METODOS] as const).map((f) => (
              <button
                key={f}
                className={"erp-chip" + (metodo === f ? " activo" : "")}
                aria-pressed={metodo === f}
                onClick={() => {
                  setMetodo(f);
                  setPagina(0);
                }}
              >
                {f}
              </button>
            ))}
          </div>
          <span className="erp-nota erp-contador">
            {filtradas.length} cobros · {formatoMXN(totalFiltrado)}
          </span>
        </div>

        <div className="erp-tabla-wrap">
          <table className="erp-tabla">
            <thead>
              <tr>
                <th>Folio</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Espacio</th>
                <th>Método</th>
                <th className="num">Cant.</th>
                <th className="num">Monto</th>
                <th>Estatus</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((v) => (
                <tr key={v.id}>
                  <td>{v.id}</td>
                  <td>{fechaMedia(v.fecha)}</td>
                  <td>
                    <strong>{v.cliente}</strong>
                    <br />
                    <span className="erp-nota">{v.ciudad}</span>
                  </td>
                  <td>
                    {v.servicio}
                    <br />
                    <span className="erp-nota">{v.seccion}</span>
                  </td>
                  <td>{v.metodoPago}</td>
                  <td className="num">{v.cantidad}</td>
                  <td className="num">{formatoMXN(v.total)}</td>
                  <td>
                    <span className="erp-badge pagado">Pagado</span>
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={8} className="erp-vacio">
                    No hay cobros con esos criterios.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {paginas > 1 && (
          <div className="erp-acciones">
            <button className="erp-btn chico" disabled={actual === 0} onClick={() => setPagina(actual - 1)}>
              ← Anterior
            </button>
            <span className="erp-nota">
              Página {actual + 1} de {paginas}
            </span>
            <button className="erp-btn chico" disabled={actual >= paginas - 1} onClick={() => setPagina(actual + 1)}>
              Siguiente →
            </button>
          </div>
        )}
      </section>
    </>
  );
}
