import { useErp } from "./ErpContext";
import { SECCIONES, SERVICIOS, ventas } from "../../data/ventas";
import { descargarCSV, formatoMXN } from "../../utils/formato";
import type { EstatusEspacio } from "../../types/erp";

const estatuses: EstatusEspacio[] = ["Disponible", "Apartado", "Ocupado"];

export default function Reportes() {
  const { espacios, restablecer, notificar } = useErp();

  const exportarVentas = () => {
    descargarCSV("ventas-espacios-publicitarios.csv", [
      ["Folio", "Fecha", "Cliente", "Sección", "Estado", "Ciudad", "Servicio", "Método de pago", "Precio unitario", "Cantidad", "Total"],
      ...ventas.map((v) => [v.id, v.fecha, v.cliente, v.seccion, v.estado, v.ciudad, v.servicio, v.metodoPago, v.precioUnitario, v.cantidad, v.total]),
    ]);
    notificar("Ventas exportadas a CSV");
  };

  const exportarEspacios = () => {
    descargarCSV("espacios-publicitarios.csv", [
      ["ID", "Sección", "Servicio", "Precio MXN", "Estatus"],
      ...espacios.map((e) => [e.id, e.seccion, e.servicio, e.precio, e.estatus]),
    ]);
    notificar("Espacios exportados a CSV");
  };

  const ingreso = (seccion: string, servicio: string) =>
    ventas.filter((v) => v.seccion === seccion && v.servicio === servicio).reduce((s, v) => s + v.total, 0);

  const totalesServicio = SERVICIOS.map((sv) => ventas.filter((v) => v.servicio === sv).reduce((s, v) => s + v.total, 0));
  const granTotal = totalesServicio.reduce((a, b) => a + b, 0);

  return (
    <>
      <div className="erp-titulo erp-titulo-fila">
        <div>
          <h1>Reportes</h1>
          <p>Ingresos por sección y servicio, y estado del catálogo de espacios.</p>
        </div>
        <div className="erp-acciones">
          <button className="erp-btn" onClick={() => window.print()}>
            Imprimir / PDF
          </button>
          <button className="erp-btn primario" onClick={exportarVentas}>
            Exportar ventas (CSV)
          </button>
          <button className="erp-btn" onClick={exportarEspacios}>
            Exportar espacios (CSV)
          </button>
        </div>
      </div>

      <section className="erp-card" aria-labelledby="h-matriz">
        <h2 id="h-matriz">Ingresos por sección y servicio</h2>
        <div className="erp-tabla-wrap">
          <table className="erp-tabla">
            <thead>
              <tr>
                <th>Sección</th>
                {SERVICIOS.map((s) => (
                  <th key={s} className="num">
                    {s}
                  </th>
                ))}
                <th className="num">Total</th>
              </tr>
            </thead>
            <tbody>
              {SECCIONES.map((sec) => {
                const fila = SERVICIOS.map((sv) => ingreso(sec, sv));
                return (
                  <tr key={sec}>
                    <td>
                      <strong>{sec}</strong>
                    </td>
                    {fila.map((v, i) => (
                      <td key={i} className="num">
                        {formatoMXN(v)}
                      </td>
                    ))}
                    <td className="num">
                      <strong>{formatoMXN(fila.reduce((a, b) => a + b, 0))}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td>
                  <strong>Total</strong>
                </td>
                {totalesServicio.map((t, i) => (
                  <td key={i} className="num">
                    <strong>{formatoMXN(t)}</strong>
                  </td>
                ))}
                <td className="num">
                  <strong>{formatoMXN(granTotal)}</strong>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="erp-card" aria-labelledby="h-estatus">
        <h2 id="h-estatus">Espacios por estatus</h2>
        <div className="erp-tabla-wrap">
          <table className="erp-tabla">
            <thead>
              <tr>
                <th>Servicio</th>
                {estatuses.map((s) => (
                  <th key={s} className="num">
                    {s}
                  </th>
                ))}
                <th className="num">Total</th>
              </tr>
            </thead>
            <tbody>
              {SERVICIOS.map((sv) => {
                const fila = estatuses.map((s) => espacios.filter((e) => e.servicio === sv && e.estatus === s).length);
                return (
                  <tr key={sv}>
                    <td>
                      <strong>{sv}</strong>
                    </td>
                    {fila.map((n, i) => (
                      <td key={i} className="num">
                        {n}
                      </td>
                    ))}
                    <td className="num">
                      <strong>{fila.reduce((a, b) => a + b, 0)}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="erp-card erp-no-print">
        <h2>Catálogo de espacios</h2>
        <p className="erp-nota">
          Los cambios al catálogo se guardan solo en este navegador. Las ventas vienen del archivo de datos y no se modifican aquí.
        </p>
        <button className="erp-btn" onClick={restablecer}>
          Restablecer catálogo inicial
        </button>
      </section>
    </>
  );
}
