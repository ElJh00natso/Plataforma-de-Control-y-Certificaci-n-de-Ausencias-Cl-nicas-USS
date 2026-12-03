"use client";

import { useState } from "react";
import { useLoadingScreenTime } from "../shared/LoadingScreenTime";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [rut, setRut] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const transicion = useLoadingScreenTime();

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting || transicion.enCurso) return;

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/usuario/autenticacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rut, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message ?? "No fue posible validar las credenciales.");
        return;
      }

      const destinos = {
        estudiante: "/Estudiante",
        docente: "/Docente",
        administrador: "/Administrador",
      };
      const destino = destinos[data.user?.role];
      if (!destino) {
        setError("No fue posible determinar el perfil de tu cuenta.");
        return;
      }
      transicion.navegar({ destino, mensaje: "Cargando tu espacio…" });
    } catch {
      setError("No fue posible conectar con el servicio de autenticación.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function entrarComoEstudiante() {
    if (isSubmitting || transicion.enCurso) return;
    setError("");
    setIsSubmitting(true);
    try {
      const respuesta = await fetch("/api/usuario/acceso-demo", { method: "POST" });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.message || "No fue posible iniciar la demostración.");
      transicion.navegar({ destino: "/Estudiante", mensaje: "Cargando tu espacio…" });
    } catch (err) {
      setError(err.message || "No fue posible iniciar la demostración.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="w-full space-y-5" onSubmit={handleSubmit}>
      <div>
        <label className="mb-2 ml-1 block text-sm font-semibold text-slate-800" htmlFor="rut">
          RUT
        </label>
        <div className="group relative">
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500 transition-colors group-focus-within:text-[#091581]">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 7a3 3 0 11-6 0 3 3 0 016 0zM5.5 20a6.5 6.5 0 0113 0M4 4h16v16H4z" />
            </svg>
          </span>
          <input
            autoComplete="username"
            className="h-12 w-full rounded-xl border border-slate-200 bg-[#f4f7fb] pl-12 pr-4 text-sm font-medium text-slate-800 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#091581] focus:ring-4 focus:ring-[#e8eef8]"
            id="rut"
            name="rut"
            onChange={(event) => setRut(event.target.value)}
            placeholder="12.345.678-9"
            required
            type="text"
            value={rut}
          />
        </div>
      </div>

      <div>
        <label className="mb-2 ml-1 block text-sm font-semibold text-slate-800" htmlFor="password">
          Contraseña
        </label>
        <div className="group relative">
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500 transition-colors group-focus-within:text-[#091581]">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M7 10V7a5 5 0 0110 0v3m-11 0h12a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7a2 2 0 012-2zm5 4v3" />
            </svg>
          </span>
          <input
            autoComplete="current-password"
            className="h-12 w-full rounded-xl border border-slate-200 bg-[#f4f7fb] pl-12 pr-12 text-sm font-medium text-slate-800 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#091581] focus:ring-4 focus:ring-[#e8eef8]"
            id="password"
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Ingresa tu contraseña"
            required
            type={showPassword ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition-colors hover:text-[#091581] focus-visible:outline-2 focus-visible:outline-[#091581]"
            onClick={() => setShowPassword((value) => !value)}
            type="button"
          >
            {showPassword ? (
              <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.3-2.3 3.3M6.2 6.2C4.3 7.5 3.1 9.4 2.5 12c1 2.8 4.5 7 9.5 7 1 0 1.9-.2 2.7-.5" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                <circle cx="12" cy="12" r="2.5" strokeWidth="1.8" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      <button
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#091581] px-4 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-[#091581]/15 transition hover:bg-[#060e5e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#091581] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isSubmitting || transicion.enCurso}
        type="submit"
      >
        {isSubmitting ? "Validando…" : "Ingresar"}
      </button>

      <button
        className="flex min-h-12 w-full items-center justify-center rounded-xl border border-[#091581] bg-white px-4 py-3 text-sm font-bold text-[#091581] transition hover:bg-[#eef2ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#091581] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isSubmitting || transicion.enCurso}
        onClick={entrarComoEstudiante}
        type="button"
      >
        Entrar como estudiante (demo)
      </button>

      <p className="text-center text-xs leading-5 text-slate-500">
        Acceso temporal de demostración.
      </p>
    </form>
  );
}
