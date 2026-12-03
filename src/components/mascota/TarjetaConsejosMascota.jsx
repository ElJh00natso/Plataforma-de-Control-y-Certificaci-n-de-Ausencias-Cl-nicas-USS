"use client";

import { useState } from "react";

export default function TarjetaConsejosMascota({ icono, consejos }) {
  const [visible, setVisible] = useState(false);
  const [consejoIndex, setConsejoIndex] = useState(0);
  const indice = consejoIndex % consejos.length;

  return (
    <aside className="fixed bottom-4 right-4 z-20 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {visible && (
        <section aria-label="Consejos de Mueli" className="w-[min(21rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/15">
          <header className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white px-4 py-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center" aria-hidden="true">{icono}</span>
            <div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">¡Hola! Soy Mueli</p><p className="text-xs text-slate-500">Tu guía de Odontología USS</p></div>
            <button type="button" onClick={() => setVisible(false)} aria-label="Ocultar consejos de Mueli" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg text-slate-500 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#091581]">×</button>
          </header>
          <div className="px-4 py-3">
            <p className="text-sm leading-6 text-slate-800">{consejos[indice]}</p>
            <div className="mt-3 flex items-center justify-between gap-3"><span className="text-xs text-slate-500">Consejo {indice + 1} de {consejos.length}</span><button type="button" onClick={() => setConsejoIndex((actual) => actual + 1)} className="rounded-lg px-3 py-2 text-xs font-bold text-[#091581] hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-[#091581]">Otro consejo</button></div>
          </div>
        </section>
      )}
      <button type="button" onClick={() => setVisible((actual) => !actual)} aria-label={visible ? "Ocultar consejos de Mueli" : "Mostrar consejos de Mueli"} aria-expanded={visible} className="flex h-16 w-16 items-center justify-center bg-transparent transition-transform hover:scale-110 focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#091581] motion-reduce:transform-none motion-reduce:transition-none">{icono}</button>
    </aside>
  );
}
