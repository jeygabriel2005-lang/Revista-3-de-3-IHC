import { Link } from "react-router-dom";
import { useErp } from "./ErpContext";
import { SECCIONES, SERVICIOS, ventas, FECHA_FIN } from "../../data/ventas";
import { agrupar, fechaMedia } from "../../utils/crm";
import { formatoMXN } from "../../utils/formato";

export default function Dashboard() {
  const { espacios } = useErp();

  const total = ventas.reduce((s, v) => s + v.total, 0);
  const clientes = new Set(ventas.map((v) => v.cliente)).size;
  const unidades = ventas.reduce((s, v) => s + v.cantidad, 0);
  const disponibles = espacios.filter((e) => e.estatus === "Disponible");
  const ocupados = espacios.filter((e) => e.estatus === "Ocupado");

  // Mes en curso = el mes de la última venta registrada
  const mes = FECHA_FIN.slice(0, 7);
  const delMes = ventas.filter((v) => v.fecha.startsWith(mes));
  const totalMes = delMes.reduce((s, v) => s + v.total, 0);

  const kpis = [
    { etiqueta: "Ingresos totales", valor: formatoMXN(total), nota: `${ventas.length} ventas · ${unidades} espacios vendidos` },
    { etiqueta: "Ingresos del último mes", valor: formatoMXN(totalMes), nota: `${delMes.length} ventas en el mes de la última venta` },
    { etiqueta: "Anunciantes", valor: String(clientes), nota: "Clientes con al menos una compra" },
    { etiqueta: "Espacios disponibles", valor: `${disponibles.length} de ${espacios.length}`, nota: `${ocupados.length} ocupados` },
  ];

  const porSeccion = agrupar(ventas, SECCIONES, (v) => v.seccion).sort((a, b) => b.total - a.total);
  const porServicio = agrupar(ventas, SERVICIOS, (v) => v.servicio);
  const maxSeccion = Math.max(...porSeccion.map((s) => s.total), 1);
  const maxServicio = Math.max(...porServicio.map((s) => s.total), 1);

  const recientes = [...ventas].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id)).slice(0, 6);

  return (
    <>
      <div className="erp-titulo">
        <h1>Dashboard</h1>
        <p>Resumen de ventas de espacios publicitarios, anunciantes y disponibilidad.</p>
      </div>

      <section className="erp-kpis" aria-label="Indicadores clave">
        {kpis.map((k) => (
          <article key={k.etiqueta} className="erp-card erp-kpi">
            <span className="erp-label">{k.etiqueta}</span>
            <strong>{k.valor}</strong>
            <span className="erp-nota">{k.nota}</span>
          </article>
        ))}
      </section>

      <div className="erp-dos-col">
        <section className="erp-card" aria-labelledby="h-secciones">
          <h2 id="h-secciones">Ingresos por sección</h2>
          <div className="erp-barras" role="img" aria-label="Gráfica de barras con los ingresos por sección">
            {porSeccion.map((s) => (
              <div key={s.clave} className="erp-barra-fila">
                <span className="erp-barra-etiqueta">{s.clave}</span>
                <div className="erp-barra-pista">
                  <div className="erp-barra" style={{ width: `${(s.total / maxSeccion) * 100}%` }} />
                </div>
                <span className="erp-barra-valor">{formatoMXN(s.total)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="erp-card" aria-labelledby="h-servicios">
          <h2 id="h-servicios">Ingresos por servicio</h2>
          <div className="erp-barras" role="img" aria-label="Gráfica de barras con los ingresos por servicio contratado">
            {porServicio.map((s) => (
              <div key={s.clave} className="erp-barra-fila">
                <span className="erp-barra-etiqueta">{s.clave}</span>
                <div className="erp-barra-pista">
                  <div className="erp-barra" style={{ width: `${(s.total / maxServicio) * 100}%` }} />
                </div>
                <span className="erp-barra-valor">{formatoMXN(s.total)}</span>
              </div>
            ))}
          </div>
          <p className="erp-nota" style={{ marginTop: 10 }}>
            {porServicio.map((s) => `${s.unidades} × ${s.clave}`).join(" · ")}
          </p>
        </section>
      </div>

      <section className="erp-card" aria-labelledby="h-recientes">
        <div className="erp-card-cab">
          <h2 id="h-recientes">Últimas ventas</h2>
          <Link to="/erp/finanzas" className="erp-enlace">
            Ver todas →
          </Link>
        </div>
        <ul className="erp-lista">
          {recientes.map((v) => (
            <li key={v.id}>
              <div>
                <strong>
                  {v.servicio} · {v.seccion}
                </strong>
                <span className="erp-nota">
                  {v.cliente} · {v.ciudad} · {fechaMedia(v.fecha)}
                </span>
              </div>
              <div className="erp-lista-der">
                <span>{formatoMXN(v.total)}</span>
                <span className="erp-badge pagado">Pagado</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
