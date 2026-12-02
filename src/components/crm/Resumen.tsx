import { useMemo, useState } from "react";
import { useCrm } from "./CrmContext";
import GraficaBarras from "./GraficaBarras";
import MapaCiudades from "./MapaCiudades";
import { CIUDADES, FECHA_FIN, FECHA_INICIO, SECCIONES, SERVICIOS, ventas } from "../../data/ventas";
import {
  agrupar,
  diasEntre,
  enRango,
  fechaMedia,
  formatoPorcentaje,
  porPeriodo,
  sumar,
  sumarDias,
  variacion,
} from "../../utils/crm";
import { descargarCSV, formatoMXN } from "../../utils/formato";

const atajos = [
  { etiqueta: "Últimos 7 días", dias: 7 },
  { etiqueta: "Últimos 30 días", dias: 30 },
  { etiqueta: "Últimos 90 días", dias: 90 },
  { etiqueta: "Últimos 12 meses", dias: 365 },
  { etiqueta: "Todo el periodo", dias: diasEntre(FECHA_INICIO, FECHA_FIN) + 1 },
];

export default function Resumen() {
  const { contactos, notificar } = useCrm();
  const [desde, setDesde] = useState(sumarDias(FECHA_FIN, -29));
  const [hasta, setHasta] = useState(FECHA_FIN);
  const [verTodas, setVerTodas] = useState(false);

  // Si el usuario pone las fechas al revés, se avisa y se usan ordenadas
  const invertido = desde > hasta;
  const [d, h] = invertido ? [hasta, desde] : [desde, hasta];

  const calculos = useMemo(() => {
    const dias = diasEntre(d, h) + 1;
    const enPeriodo = enRango(ventas, d, h);
    const total = sumar(enPeriodo);
    const unidades = enPeriodo.reduce((s, v) => s + v.cantidad, 0);

    const prevHasta = sumarDias(d, -1);
    const prevDesde = sumarDias(prevHasta, -(dias - 1));
    const hayPrevio = prevDesde >= FECHA_INICIO;
    const totalPrevio = hayPrevio ? sumar(enRango(ventas, prevDesde, prevHasta)) : 0;

    // Mejor día: se calcula siempre por día, aunque la gráfica esté agrupada por mes
    const porDiaMap = new Map<string, { total: number; cuantas: number }>();
    for (const v of enPeriodo) {
      const x = porDiaMap.get(v.fecha) ?? { total: 0, cuantas: 0 };
      x.total += v.total;
      x.cuantas += 1;
      porDiaMap.set(v.fecha, x);
    }
    let mejor: { fecha: string; total: number; cuantas: number } | null = null;
    porDiaMap.forEach((x, fecha) => {
      if (!mejor || x.total > mejor.total) mejor = { fecha, ...x };
    });

    const abiertos = contactos.filter((c) => c.etapa !== "Cerrado");
    const cerrados = contactos.length - abiertos.length;

    const { puntos, agrupado } = porPeriodo(ventas, d, h);

    return {
      dias,
      enPeriodo,
      total,
      unidades,
      cuantas: enPeriodo.length,
      ticket: enPeriodo.length ? total / enPeriodo.length : 0,
      mejor: mejor as { fecha: string; total: number; cuantas: number } | null,
      cambio: hayPrevio ? variacion(total, totalPrevio) : null,
      totalPrevio,
      puntos,
      agrupado,
      ciudades: agrupar(enPeriodo, CIUDADES.map((c) => c.ciudad), (v) => v.ciudad),
      servicios: agrupar(enPeriodo, SERVICIOS, (v) => v.servicio),
      secciones: agrupar(enPeriodo, SECCIONES, (v) => v.seccion).sort((a, b) => b.total - a.total),
      pipelineValor: abiertos.reduce((s, c) => s + c.valorEstimado, 0),
      abiertos: abiertos.length,
      conversion: contactos.length ? (cerrados / contactos.length) * 100 : 0,
      ordenadas: [...enPeriodo].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id)),
    };
  }, [d, h, contactos]);

  const maxServicio = Math.max(...calculos.servicios.map((t) => t.total), 1);
  const visibles = verTodas ? calculos.ordenadas : calculos.ordenadas.slice(0, 10);

  const cambioTexto = calculos.cambio === null ? "—" : formatoPorcentaje(calculos.cambio);
  const cambioClase = calculos.cambio === null ? "" : calculos.cambio >= 0 ? "pos" : "neg";

  const kpis = [
    { etiqueta: "Ingresos del periodo", valor: formatoMXN(calculos.total), nota: `${calculos.dias} ${calculos.dias === 1 ? "día" : "días"} seleccionados` },
    { etiqueta: "Ventas cerradas", valor: String(calculos.cuantas), nota: `${calculos.unidades} espacios vendidos` },
    { etiqueta: "Ticket promedio", valor: formatoMXN(calculos.ticket), nota: "Ingreso por venta" },
    {
      etiqueta: "Mejor día",
      valor: calculos.mejor ? fechaMedia(calculos.mejor.fecha) : "—",
      nota: calculos.mejor ? `${formatoMXN(calculos.mejor.total)} · ${calculos.mejor.cuantas} ${calculos.mejor.cuantas === 1 ? "venta" : "ventas"}` : "Sin ventas en el periodo",
    },
    {
      etiqueta: "Vs. periodo anterior",
      valor: cambioTexto,
      clase: cambioClase,
      nota: calculos.cambio === null ? "Sin datos del periodo anterior" : `Antes: ${formatoMXN(calculos.totalPrevio)}`,
    },
    {
      etiqueta: "Pipeline abierto",
      valor: formatoMXN(calculos.pipelineValor),
      nota: `${calculos.abiertos} oportunidades · conversión ${calculos.conversion.toFixed(0)} %`,
    },
  ];

  const exportar = () => {
    descargarCSV(`ventas-${d}_a_${h}.csv`, [
      ["Folio", "Fecha", "Cliente", "Sección", "Servicio", "Ciudad", "Estado", "Método de pago", "Cantidad", "Total MXN"],
      ...calculos.ordenadas.map((v) => [v.id, v.fecha, v.cliente, v.seccion, v.servicio, v.ciudad, v.estado, v.metodoPago, v.cantidad, v.total]),
    ]);
    notificar("Ventas del periodo exportadas a CSV");
  };

  const cambiar = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) set(e.target.value);
  };

  return (
    <>
      <div className="erp-titulo">
        <h1>Resumen comercial</h1>
        <p>Ingresos, ventas y ciudades del periodo que elijas.</p>
      </div>

      <section className="erp-card" aria-label="Selector de periodo">
        <div className="crm-rango">
          <div className="erp-campo">
            <label htmlFor="r-desde">Desde</label>
            <input id="r-desde" type="date" min={FECHA_INICIO} max={FECHA_FIN} value={desde} onChange={cambiar(setDesde)} aria-invalid={invertido} />
          </div>
          <div className="erp-campo">
            <label htmlFor="r-hasta">Hasta</label>
            <input id="r-hasta" type="date" min={FECHA_INICIO} max={FECHA_FIN} value={hasta} onChange={cambiar(setHasta)} aria-invalid={invertido} />
          </div>
          <div className="erp-chips" role="group" aria-label="Periodos rápidos">
            {atajos.map((a) => {
              const ini = a.dias > diasEntre(FECHA_INICIO, FECHA_FIN) ? FECHA_INICIO : sumarDias(FECHA_FIN, -(a.dias - 1));
              const activo = d === ini && h === FECHA_FIN;
              return (
                <button
                  key={a.etiqueta}
                  className={"erp-chip" + (activo ? " activo" : "")}
                  aria-pressed={activo}
                  onClick={() => {
                    setDesde(ini);
                    setHasta(FECHA_FIN);
                  }}
                >
                  {a.etiqueta}
                </button>
              );
            })}
          </div>
        </div>
        {invertido && (
          <p className="erp-error" role="alert" style={{ marginTop: 10 }}>
            La fecha inicial es posterior a la final. Mostramos el periodo con las fechas ordenadas.
          </p>
        )}
        <p className="erp-nota" style={{ marginTop: 10 }}>
          Mostrando del <strong>{fechaMedia(d)}</strong> al <strong>{fechaMedia(h)}</strong>. Datos disponibles del {fechaMedia(FECHA_INICIO)} al {fechaMedia(FECHA_FIN)}.
        </p>
      </section>

      <section className="erp-kpis seis" aria-label="Indicadores clave">
        {kpis.map((k) => (
          <article key={k.etiqueta} className="erp-card erp-kpi">
            <span className="erp-label">{k.etiqueta}</span>
            <strong className={k.clase ? `crm-delta ${k.clase}` : ""}>{k.valor}</strong>
            <span className="erp-nota">{k.nota}</span>
          </article>
        ))}
      </section>

      <section className="erp-card" aria-labelledby="h-barras">
        <GraficaBarras datos={calculos.puntos} agrupado={calculos.agrupado} />
      </section>

      <section className="erp-card" aria-labelledby="h-mapa">
        <h2 id="h-mapa">Ventas por ciudad</h2>
        <MapaCiudades datos={calculos.ciudades} />
      </section>

      <div className="erp-dos-col">
        <section className="erp-card" aria-labelledby="h-servicios">
          <h2 id="h-servicios">Ingresos por servicio</h2>
          <div className="erp-barras">
            {calculos.servicios.map((t) => (
              <div key={t.clave} className="erp-barra-fila">
                <span className="erp-barra-etiqueta">{t.clave}</span>
                <div className="erp-barra-pista">
                  <div className="erp-barra" style={{ width: `${(t.total / maxServicio) * 100}%` }} />
                </div>
                <span className="erp-barra-valor">{formatoMXN(t.total)}</span>
              </div>
            ))}
          </div>
          <p className="erp-nota" style={{ marginTop: 10 }}>
            {calculos.servicios.map((t) => `${t.unidades} × ${t.clave}`).join(" · ")}
          </p>
        </section>

        <section className="erp-card" aria-labelledby="h-secciones">
          <h2 id="h-secciones">Ventas por sección</h2>
          <div className="erp-tabla-wrap">
            <table className="erp-tabla crm-chica">
              <thead>
                <tr>
                  <th>Sección</th>
                  <th className="num">Ventas</th>
                  <th className="num">Ingresos</th>
                </tr>
              </thead>
              <tbody>
                {calculos.secciones.map((s) => (
                  <tr key={s.clave}>
                    <td>
                      <strong>{s.clave}</strong>
                    </td>
                    <td className="num">{s.ventas}</td>
                    <td className="num">{formatoMXN(s.total)}</td>
                  </tr>
                ))}
                {calculos.cuantas === 0 && (
                  <tr>
                    <td colSpan={3} className="erp-vacio">
                      Sin ventas en este periodo.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="erp-card" aria-labelledby="h-ventas">
        <div className="erp-card-cab">
          <h2 id="h-ventas">Ventas del periodo ({calculos.cuantas})</h2>
          <button className="erp-btn chico" onClick={exportar} disabled={calculos.cuantas === 0}>
            Exportar CSV
          </button>
        </div>
        <div className="erp-tabla-wrap">
          <table className="erp-tabla">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Espacio</th>
                <th>Ciudad</th>
                <th className="num">Cant.</th>
                <th className="num">Monto</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((v) => (
                <tr key={v.id}>
                  <td>{fechaMedia(v.fecha)}</td>
                  <td>
                    <strong>{v.cliente}</strong>
                  </td>
                  <td>
                    {v.servicio}
                    <br />
                    <span className="erp-nota">{v.seccion}</span>
                  </td>
                  <td>{v.ciudad}</td>
                  <td className="num">{v.cantidad}</td>
                  <td className="num">{formatoMXN(v.total)}</td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={6} className="erp-vacio">
                    No hay ventas en este periodo. Amplía las fechas para ver más.
                  </td>
                </tr>
              )}
            </tbody>
            {calculos.cuantas > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={5}>
                    <strong>Total del periodo</strong>
                  </td>
                  <td className="num">
                    <strong>{formatoMXN(calculos.total)}</strong>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        {calculos.ordenadas.length > 10 && (
          <div className="erp-acciones">
            <button className="erp-btn" onClick={() => setVerTodas((v) => !v)}>
              {verTodas ? "Ver menos" : `Ver las ${calculos.ordenadas.length} ventas`}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
