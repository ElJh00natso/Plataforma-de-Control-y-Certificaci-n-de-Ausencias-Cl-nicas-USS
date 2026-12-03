"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { clasificarEstado } from "../justifications/useJustificaciones";
import ModalJustificacion from "./ModalJustificacion";

const estados = {
  en_revision: { texto: "En revisión", color: "border-amber-200 bg-amber-50 text-amber-800" },
  aprobadas: { texto: "Aprobada", color: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  rechazadas: { texto: "Rechazada", color: "border-rose-200 bg-rose-50 text-rose-800" },
  otros: { texto: "Estado no reconocido", color: "border-slate-200 bg-slate-50 text-slate-700" },
};
const filtrosVacios = { fecha_inicio: "", fecha_termino: "", estado: "", estudiante: "", nrc: "" };
const inputClass = "mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#091581] focus:ring-4 focus:ring-[#e8eef8]";

function mostrarFecha(valor) {
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? "Fecha no disponible" : new Intl.DateTimeFormat("es-CL", { dateStyle: "medium", timeZone: "America/Santiago" }).format(fecha);
}

export default function ListaJustificaciones() {
  const [filtros, setFiltros] = useState(filtrosVacios);
  const [aplicados, setAplicados] = useState(filtrosVacios);
  const [estadoConsulta, setEstadoConsulta] = useState("cargando");
  const [error, setError] = useState("");
  const [justificaciones, setJustificaciones] = useState([]);
  const [paginacion, setPaginacion] = useState({ pagina: 1, total: 0, totalPaginas: 0 });
  const [seleccionada, setSeleccionada] = useState(null);
  const solicitud = useRef(null);

  const consultar = useCallback(async (criterios, pagina = 1) => {
    solicitud.current?.abort();
    const controller = new AbortController();
    solicitud.current = controller;
    setEstadoConsulta("cargando");
    setError("");
    try {
      const params = new URLSearchParams({ pagina: String(pagina) });
      Object.entries(criterios).forEach(([clave, valor]) => { if (valor.trim()) params.set(clave, valor.trim()); });
      const response = await fetch(`/api/Administrador/justificaciones?${params}`, { signal: controller.signal, cache: "no-store" });
      const datos = await response.json();
      if (!response.ok) throw new Error(datos.message || "No fue posible consultar las justificaciones.");
      if (!Array.isArray(datos.justificaciones) || !datos.paginacion) throw new Error("La respuesta recibida no es válida.");
      setJustificaciones(datos.justificaciones.map((item) => ({ ...item, id: `JUS-${item.id}`, ...estados[clasificarEstado(item.estado)] })));
      setPaginacion(datos.paginacion);
      setEstadoConsulta("disponible");
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "No fue posible consultar las justificaciones.");
        setEstadoConsulta("error");
      }
    }
  }, []);

  useEffect(() => {
    consultar(filtrosVacios);
    return () => solicitud.current?.abort();
  }, [consultar]);

  function cambiar(campo, valor) { setFiltros((actual) => ({ ...actual, [campo]: valor })); }
  function buscar(event) {
    event.preventDefault();
    if (filtros.fecha_inicio && filtros.fecha_termino && filtros.fecha_inicio > filtros.fecha_termino) {
      setError("La fecha de inicio debe ser anterior o igual a la fecha de término.");
      return;
    }
    setAplicados({ ...filtros });
    consultar(filtros);
  }
  function limpiar() {
    setFiltros(filtrosVacios);
    setAplicados(filtrosVacios);
    consultar(filtrosVacios);
  }

  return (
    <section aria-label="Búsqueda de justificaciones" className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <form className="border-b border-slate-200 bg-slate-50/70 p-5 sm:p-6" onSubmit={buscar}>
        <h2 className="text-base font-bold text-slate-800">Buscar justificaciones</h2>
        <p className="mt-1 text-sm text-slate-500">Filtra por fecha de envío y otros datos de la solicitud.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-sm font-semibold text-slate-700">Fecha de inicio<input className={inputClass} type="date" value={filtros.fecha_inicio} onChange={(e) => cambiar("fecha_inicio", e.target.value)} /></label>
          <label className="text-sm font-semibold text-slate-700">Fecha de término<input className={inputClass} type="date" value={filtros.fecha_termino} onChange={(e) => cambiar("fecha_termino", e.target.value)} /></label>
          <label className="text-sm font-semibold text-slate-700">Estado<select className={inputClass} value={filtros.estado} onChange={(e) => cambiar("estado", e.target.value)}><option value="">Todos</option><option value="en_revision">En revisión</option><option value="aprobadas">Aprobadas</option><option value="rechazadas">Rechazadas</option></select></label>
          <label className="text-sm font-semibold text-slate-700">Estudiante<input className={inputClass} maxLength={100} placeholder="Nombre o apellido" type="search" value={filtros.estudiante} onChange={(e) => cambiar("estudiante", e.target.value)} /></label>
          <label className="text-sm font-semibold text-slate-700">NRC<input className={inputClass} maxLength={50} placeholder="NRC del curso" type="search" value={filtros.nrc} onChange={(e) => cambiar("nrc", e.target.value)} /></label>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button className="rounded-xl bg-[#091581] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#060e5e]" type="submit">Buscar</button>
          <button className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100" onClick={limpiar} type="button">Limpiar filtros</button>
          {estadoConsulta === "disponible" && <p aria-live="polite" className="text-sm text-slate-500">{paginacion.total} {paginacion.total === 1 ? "solicitud" : "solicitudes"}</p>}
        </div>
        {error && <p className="mt-3 text-sm text-rose-700" role="alert">{error}</p>}
      </form>

      {estadoConsulta === "cargando" ? (
        <div aria-label="Cargando justificaciones" className="divide-y divide-slate-200" role="status">
          {[1, 2, 3].map((fila) => <div key={fila} aria-hidden="true" className="flex animate-pulse items-center justify-between gap-4 px-5 py-6 motion-reduce:animate-none sm:px-6"><div className="w-full space-y-3"><div className="h-4 w-44 max-w-full rounded bg-slate-200" /><div className="h-3 w-80 max-w-full rounded bg-slate-100" /></div><div className="h-7 w-24 shrink-0 rounded-full bg-slate-100" /></div>)}
          <span className="sr-only">Cargando justificaciones…</span>
        </div>
      ) : estadoConsulta === "error" ? (
        <div className="px-6 py-10 text-center"><p className="text-sm text-slate-600">No se pudieron cargar los resultados.</p><button className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-[#091581] hover:bg-slate-50" onClick={() => consultar(aplicados, paginacion.pagina)} type="button">Reintentar</button></div>
      ) : justificaciones.length ? (
        <>
          <ul className="divide-y divide-slate-200">
            {justificaciones.map((item) => <li key={item.id}><button type="button" onClick={() => setSeleccionada(item)} className="flex w-full flex-col gap-3 px-5 py-5 text-left transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#091581] sm:flex-row sm:items-center sm:justify-between sm:px-6"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-800">{item.estudiante}</h3><span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500">{item.id}</span></div><p className="mt-1.5 text-sm leading-6 text-slate-600">{item.curso} · NRC {item.nrc} <span className="mx-1 text-slate-300">•</span> Prof. {item.docente}</p><p className="mt-1 text-sm text-slate-500">Enviada: {mostrarFecha(item.fecha)}</p></div><span className={`w-fit shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${item.color}`}>{item.texto}</span></button></li>)}
          </ul>
          {paginacion.totalPaginas > 1 && <div className="flex items-center justify-center gap-4 border-t border-slate-200 px-4 py-4 text-sm"><button className="rounded-lg border border-slate-200 px-3 py-2 font-semibold text-[#091581] disabled:opacity-40" disabled={paginacion.pagina <= 1} onClick={() => consultar(aplicados, paginacion.pagina - 1)} type="button">Anterior</button><span className="text-slate-600">Página {paginacion.pagina} de {paginacion.totalPaginas}</span><button className="rounded-lg border border-slate-200 px-3 py-2 font-semibold text-[#091581] disabled:opacity-40" disabled={paginacion.pagina >= paginacion.totalPaginas} onClick={() => consultar(aplicados, paginacion.pagina + 1)} type="button">Siguiente</button></div>}
        </>
      ) : paginacion.total > 0 && paginacion.pagina > 1 ? (
        <div className="px-6 py-10 text-center text-sm text-slate-500"><p>Esta página ya no tiene resultados. La lista pudo haber cambiado.</p><button className="mt-4 rounded-xl border border-slate-200 px-4 py-2 font-semibold text-[#091581] hover:bg-slate-50" onClick={() => consultar(aplicados, Math.max(1, Math.min(paginacion.pagina - 1, paginacion.totalPaginas)))} type="button">Volver a los resultados</button></div>
      ) : (
        <div className="px-6 py-10 text-center text-sm text-slate-500">{Object.values(aplicados).some((valor) => valor.trim()) ? "No se encontraron justificaciones con esos filtros." : "Aún no hay justificaciones registradas."}</div>
      )}
      {seleccionada && <ModalJustificacion justificacion={seleccionada} onClose={() => setSeleccionada(null)} />}
    </section>
  );
}
