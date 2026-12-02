import { useState } from "react";
import { formatoMXN } from "../../utils/formato";
import type { Grupo } from "../../utils/crm";
import { CIUDADES } from "../../data/ventas";

/** Latitud y longitud aproximadas de las ciudades del norte de Veracruz (solo para ubicarlas en el mapa) */
const COORDS: Record<string, [number, number]> = {
  "Tampico Alto": [21.31, -97.78],
  "Cerro Azul": [21.19, -97.74],
  "Álamo Temapache": [20.92, -97.68],
  Tuxpan: [20.96, -97.4],
  Tihuatlán: [20.72, -97.54],
  "Poza Rica": [20.53, -97.46],
  Papantla: [20.45, -97.32],
};

/** Proyección esquemática al viewBox 600 x 400 (estirada para que quepan todas las burbujas) */
const proyectar = ([lat, lon]: [number, number]) => ({
  x: 90 + (lon + 97.78) * 826,
  y: 60 + (21.31 - lat) * 326,
});

const radio = (n: number, max: number): number => (n === 0 ? 10 : 14 + 24 * Math.sqrt(n / Math.max(max, 1)));

export default function MapaCiudades({ datos }: { datos: Grupo<string>[] }) {
  const [hover, setHover] = useState<string | null>(null);

  const max = Math.max(...datos.map((d) => d.ventas), 1);
  const totalVentas = datos.reduce((s, d) => s + d.ventas, 0);
  const enMapa = datos.filter((d) => COORDS[d.clave]);
  const fuera = datos.filter((d) => !COORDS[d.clave]);
  const ventasFuera = fuera.reduce((s, d) => s + d.ventas, 0);
  const activo = datos.find((d) => d.clave === hover) ?? null;
  const ranking = [...datos].sort((a, b) => b.ventas - a.ventas || b.total - a.total);
  const estadoDe = (ciudad: string) => CIUDADES.find((c) => c.ciudad === ciudad)?.estado ?? "";

  return (
    <div className="crm-mapa-grid">
      <div className="crm-mapa">
        <svg
          viewBox="0 0 600 400"
          role="group"
          aria-label="Mapa esquemático del norte de Veracruz con las ventas por ciudad. Pasa el cursor sobre cada círculo para ver el detalle."
        >
          {/* mar y tierra */}
          <rect width="600" height="400" className="mapa-mar" />
          <path
            d="M0,0 L380,0 C430,60 470,130 500,190 C530,250 570,330 600,380 L600,400 L0,400 Z"
            className="mapa-tierra"
          />

          <text x="545" y="110" className="mapa-etiqueta mapa-mar-txt" textAnchor="middle">
            Golfo
          </text>
          <text x="545" y="128" className="mapa-etiqueta mapa-mar-txt" textAnchor="middle">
            de México
          </text>
          <text x="14" y="388" className="mapa-nota">
            Mapa esquemático, sin escala
          </text>
          <g className="mapa-norte" transform="translate(40,40)">
            <path d="M0,-18 L7,6 L0,1 L-7,6 Z" />
            <text y="24" textAnchor="middle">
              N
            </text>
          </g>

          {/* burbujas: el tamaño depende del número de ventas */}
          {enMapa.map((d) => {
            const { x, y } = proyectar(COORDS[d.clave]);
            const r = radio(d.ventas, max);
            const sel = hover === d.clave;
            return (
              <g
                key={d.clave}
                tabIndex={0}
                role="img"
                aria-label={`${d.clave}: ${d.ventas} ventas por ${formatoMXN(d.total)}`}
                className={"mapa-zona" + (sel ? " activa" : "") + (d.ventas === 0 ? " vacia" : "")}
                onMouseEnter={() => setHover(d.clave)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(d.clave)}
                onBlur={() => setHover(null)}
              >
                <circle cx={x} cy={y} r={r + 10} fill="transparent" />
                <circle cx={x} cy={y} r={r} className="mapa-burbuja" />
                <text x={x} y={y + 5} textAnchor="middle" className="mapa-num">
                  {d.ventas}
                </text>
                <text x={x} y={y + r + 16} textAnchor="middle" className="mapa-zona-nombre">
                  {d.clave}
                </text>
              </g>
            );
          })}
        </svg>

        {activo && COORDS[activo.clave] && (
          <div
            className="crm-tooltip crm-tt-mapa"
            style={{
              left: `${(proyectar(COORDS[activo.clave]).x / 600) * 100}%`,
              top: `${(proyectar(COORDS[activo.clave]).y / 400) * 100}%`,
            }}
            role="status"
          >
            <strong>{activo.clave}</strong>
            <span className="crm-tt-fila">
              {activo.ventas} {activo.ventas === 1 ? "venta" : "ventas"}
              {totalVentas > 0 && ` · ${((activo.ventas / totalVentas) * 100).toFixed(0)} % del total`}
            </span>
            <span className="crm-tt-monto">{formatoMXN(activo.total)}</span>
          </div>
        )}
        {ventasFuera > 0 && (
          <p className="erp-nota" style={{ marginTop: 8 }}>
            Además hay {ventasFuera} {ventasFuera === 1 ? "venta" : "ventas"} en otras ciudades fuera del mapa (ver ranking).
          </p>
        )}
      </div>

      <div>
        <h3 className="crm-subtitulo">Ranking de ciudades</h3>
        <ol className="crm-ranking">
          {ranking.map((d) => (
            <li
              key={d.clave}
              className={hover === d.clave ? "activa" : ""}
              onMouseEnter={() => setHover(d.clave)}
              onMouseLeave={() => setHover(null)}
            >
              <div className="crm-ranking-cab">
                <span>
                  {d.clave} <span className="erp-nota">· {estadoDe(d.clave)}</span>
                </span>
                <strong>
                  {d.ventas} {d.ventas === 1 ? "venta" : "ventas"}
                </strong>
              </div>
              <div className="erp-barra-pista">
                <div className="erp-barra" style={{ width: `${(d.ventas / max) * 100}%` }} />
              </div>
              <span className="erp-nota">{formatoMXN(d.total)}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
