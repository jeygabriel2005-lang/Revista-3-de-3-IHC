import { useMemo, useState } from "react";
import { ESTADOS, ventas } from "../../data/ventas";
import { resumenClientes } from "../../utils/clientes";
import { fechaMedia } from "../../utils/crm";
import { formatoMXN } from "../../utils/formato";

export default function Clientes() {
  const clientes = useMemo(() => resumenClientes(ventas), []);
  const [estado, setEstado] = useState("Todos");
  const [q, setQ] = useState("");

  const visibles = useMemo(() => {
    const t = q.trim().toLowerCase();
    return clientes.filter(
      (c) =>
        (estado === "Todos" || c.estado === estado) &&
        (!t || `${c.nombre} ${c.ciudad} ${c.seccionPrincipal} ${c.servicioPrincipal}`.toLowerCase().includes(t)),
    );
  }, [clientes, estado, q]);

  const totalVisible = visibles.reduce((s, c) => s + c.total, 0);

  return (
    <>
      <div className="erp-titulo">
        <h1>Clientes</h1>
        <p>Anunciantes calculados a partir de las ventas: cuánto han comprado y qué espacio prefieren.</p>
      </div>

      <section className="erp-card" aria-label="Lista de clientes">
        <div className="erp-filtros">
          <div className="erp-campo erp-busqueda">
            <label htmlFor="c-buscar">Buscar</label>
            <input
              id="c-buscar"
              type="search"
              placeholder="Nombre, ciudad, sección o servicio…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="erp-campo">
            <label htmlFor="c-estado">Estado</label>
            <select id="c-estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option>Todos</option>
              {ESTADOS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <span className="erp-nota erp-contador">
            {visibles.length} de {clientes.length} clientes · {formatoMXN(totalVisible)}
          </span>
        </div>

        <div className="erp-tabla-wrap">
          <table className="erp-tabla">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Ciudad</th>
                <th>Sección habitual</th>
                <th>Servicio habitual</th>
                <th className="num">Compras</th>
                <th className="num">Total</th>
                <th>Última compra</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((c) => (
                <tr key={c.nombre}>
                  <td>
                    <strong>{c.nombre}</strong>
                  </td>
                  <td>
                    {c.ciudad}
                    <br />
                    <span className="erp-nota">{c.estado}</span>
                  </td>
                  <td>{c.seccionPrincipal}</td>
                  <td>{c.servicioPrincipal}</td>
                  <td className="num">{c.compras}</td>
                  <td className="num">{formatoMXN(c.total)}</td>
                  <td>{fechaMedia(c.ultimaCompra)}</td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={7} className="erp-vacio">
                    Sin resultados para ese filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
