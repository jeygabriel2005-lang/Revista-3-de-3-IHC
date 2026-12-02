import { useMemo, useState, type FormEvent } from "react";
import { useErp } from "./ErpContext";
import { PRECIOS, SECCIONES, SERVICIOS } from "../../data/ventas";
import { formatoMXN, siguienteId } from "../../utils/formato";
import type { Espacio, EstatusEspacio } from "../../types/erp";
import type { Seccion, Servicio } from "../../types/ventas";

const estatuses: EstatusEspacio[] = ["Disponible", "Apartado", "Ocupado"];

const vacio = { seccion: "Negocios" as Seccion, servicio: "Apartado en negocio" as Servicio, precio: String(PRECIOS["Apartado en negocio"]) };

export default function Espacios() {
  const { espacios, agregarEspacio, actualizarEspacio, eliminarEspacio } = useErp();
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<"Todos" | EstatusEspacio>("Todos");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState(vacio);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [porEliminar, setPorEliminar] = useState<Espacio | null>(null);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return espacios.filter(
      (e) =>
        (filtro === "Todos" || e.estatus === filtro) &&
        (!q || `${e.nombre} ${e.seccion} ${e.servicio} ${e.id}`.toLowerCase().includes(q)),
    );
  }, [espacios, busqueda, filtro]);

  const validar = () => {
    const e: Record<string, string> = {};
    const v = Number(form.precio);
    if (!form.precio || Number.isNaN(v) || v <= 0) e.precio = "Ingresa un precio mayor a cero.";
    return e;
  };

  const guardar = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length) return;
    agregarEspacio({
      id: siguienteId("E", espacios.map((x) => x.id)),
      nombre: `${form.servicio} · ${form.seccion}`,
      seccion: form.seccion,
      servicio: form.servicio,
      precio: Number(form.precio),
      estatus: "Disponible",
    });
    setForm(vacio);
    setMostrarForm(false);
  };

  const cancelar = () => {
    setForm(vacio);
    setErrores({});
    setMostrarForm(false);
  };

  return (
    <>
      <div className="erp-titulo erp-titulo-fila">
        <div>
          <h1>Espacios publicitarios</h1>
          <p>Catálogo de espacios que vendes: apartados en negocio, micrositios y banners por sección.</p>
        </div>
        {!mostrarForm && (
          <button className="erp-btn primario" onClick={() => setMostrarForm(true)}>
            + Nuevo espacio
          </button>
        )}
      </div>

      {mostrarForm && (
        <form className="erp-card erp-form" onSubmit={guardar} noValidate aria-label="Formulario de nuevo espacio">
          <h2>Nuevo espacio</h2>
          <div className="erp-form-grid">
            <div className="erp-campo">
              <label htmlFor="f-seccion">Sección</label>
              <select
                id="f-seccion"
                value={form.seccion}
                onChange={(e) => setForm({ ...form, seccion: e.target.value as Seccion })}
                autoFocus
              >
                {SECCIONES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="erp-campo">
              <label htmlFor="f-servicio">Servicio</label>
              <select
                id="f-servicio"
                value={form.servicio}
                onChange={(e) => {
                  const servicio = e.target.value as Servicio;
                  setForm({ ...form, servicio, precio: String(PRECIOS[servicio]) });
                }}
              >
                {SERVICIOS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="erp-campo">
              <label htmlFor="f-precio">Precio (MXN)</label>
              <input
                id="f-precio"
                type="number"
                min="0"
                inputMode="numeric"
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
                aria-invalid={!!errores.precio}
                aria-describedby={errores.precio ? "e-precio" : undefined}
              />
              {errores.precio && (
                <span id="e-precio" className="erp-error">
                  {errores.precio}
                </span>
              )}
            </div>
          </div>
          <div className="erp-acciones">
            <button type="submit" className="erp-btn primario">
              Guardar espacio
            </button>
            <button type="button" className="erp-btn" onClick={cancelar}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      <section className="erp-card" aria-label="Tabla de espacios">
        <div className="erp-filtros">
          <div className="erp-campo erp-busqueda">
            <label htmlFor="busqueda">Buscar</label>
            <input
              id="busqueda"
              type="search"
              placeholder="Sección o servicio…"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="erp-campo">
            <label htmlFor="filtro">Estatus</label>
            <select id="filtro" value={filtro} onChange={(e) => setFiltro(e.target.value as typeof filtro)}>
              <option>Todos</option>
              {estatuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <span className="erp-nota erp-contador">
            {visibles.length} de {espacios.length} espacios
          </span>
        </div>

        <div className="erp-tabla-wrap">
          <table className="erp-tabla">
            <thead>
              <tr>
                <th>ID</th>
                <th>Sección</th>
                <th>Servicio</th>
                <th className="num">Precio</th>
                <th>Estatus</th>
                <th>
                  <span className="erp-sr">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((e) => (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>
                    <strong>{e.seccion}</strong>
                  </td>
                  <td>{e.servicio}</td>
                  <td className="num">{formatoMXN(e.precio)}</td>
                  <td>
                    <select
                      className={`erp-select-badge ${e.estatus === "Disponible" ? "disponible" : e.estatus === "Apartado" ? "apartado" : "vendido"}`}
                      value={e.estatus}
                      aria-label={`Estatus de ${e.nombre}`}
                      onChange={(ev) => actualizarEspacio(e.id, { estatus: ev.target.value as EstatusEspacio })}
                    >
                      {estatuses.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      className="erp-btn peligro chico"
                      onClick={() => setPorEliminar(e)}
                      aria-label={`Eliminar ${e.nombre}`}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={6} className="erp-vacio">
                    No se encontraron espacios con esos criterios. Prueba con otra búsqueda o quita los filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {porEliminar && (
        <div className="erp-modal-fondo" onClick={() => setPorEliminar(null)}>
          <div
            className="erp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="t-eliminar"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Escape" && setPorEliminar(null)}
          >
            <h2 id="t-eliminar">¿Eliminar este espacio?</h2>
            <p>
              Se eliminará <strong>{porEliminar.nombre}</strong> ({formatoMXN(porEliminar.precio)}) del catálogo. Puedes
              restablecer el catálogo inicial desde Reportes.
            </p>
            <div className="erp-acciones">
              <button
                className="erp-btn peligro"
                onClick={() => {
                  eliminarEspacio(porEliminar.id);
                  setPorEliminar(null);
                }}
              >
                Sí, eliminar
              </button>
              <button className="erp-btn" onClick={() => setPorEliminar(null)} autoFocus>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
