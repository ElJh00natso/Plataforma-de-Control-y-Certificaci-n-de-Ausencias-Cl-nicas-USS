"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useLoadingScreenTime } from "../shared/LoadingScreenTime";
import TarjetaConsejosMascota from "./TarjetaConsejosMascota";
import { consejosPorEscena } from "./consejosPorEscena";
import { EVENTO_SALUDO_MUELI, SALUDO_MUELI_PENDIENTE } from "./eventoSaludo";
import MueliFlotante from "./animaciones/inicio/MueliFlotante";
import MueliSaludo from "./animaciones/inicio/MueliSaludo";
import MueliLectura from "./animaciones/portafolio-digital/MueliLectura";

const CLAVE_SALUDO = "mueli-saludo-justificaciones-v1";
const sinSuscripcion = () => () => {};
const clienteListo = () => true;
const servidorPendiente = () => false;
const saludoVistoEnServidor = () => true;

function suscribirAlmacenamiento(avisar) {
  window.addEventListener("storage", avisar);
  return () => window.removeEventListener("storage", avisar);
}

export default function Mascota({ rol, usuarioId, vencimiento }) {
  const pathname = usePathname();
  const { enCurso } = useLoadingScreenTime();
  const [saludoTerminado, setSaludoTerminado] = useState(null);
  const [saludoSolicitado, setSaludoSolicitado] = useState(false);
  const sesion = `${rol}:${usuarioId}:${vencimiento}`;
  const hidratado = useSyncExternalStore(sinSuscripcion, clienteListo, servidorPendiente);
  const leerSaludoVisto = useCallback(() => {
    try { return window.localStorage.getItem(CLAVE_SALUDO) === sesion; } catch { return true; }
  }, [sesion]);
  const saludoVisto = useSyncExternalStore(suscribirAlmacenamiento, leerSaludoVisto, saludoVistoEnServidor);

  useEffect(() => {
    const saludar = () => setSaludoSolicitado(true);
    window.addEventListener(EVENTO_SALUDO_MUELI, saludar);
    return () => window.removeEventListener(EVENTO_SALUDO_MUELI, saludar);
  }, []);

  useEffect(() => {
    const inicio = rol === "administrador" ? "/Administrador" : "/Estudiante";
    if (pathname !== inicio) return;
    try {
      if (window.sessionStorage.getItem(SALUDO_MUELI_PENDIENTE) === inicio) {
        window.sessionStorage.removeItem(SALUDO_MUELI_PENDIENTE);
        setSaludoSolicitado(true);
      }
    } catch { /* La animación no es necesaria para navegar. */ }
  }, [pathname, rol]);

  const terminarSaludo = useCallback(() => {
    try { window.localStorage.setItem(CLAVE_SALUDO, sesion); } catch { /* El saludo también funciona sin almacenamiento. */ }
    setSaludoTerminado(sesion);
    setSaludoSolicitado(false);
  }, [sesion]);

  if (!hidratado || enCurso) return null;
  const enInicio = pathname === (rol === "administrador" ? "/Administrador" : "/Estudiante");
  if (enInicio && (saludoSolicitado || (!saludoVisto && saludoTerminado !== sesion))) return <MueliSaludo rol="estudiante" onTerminar={terminarSaludo} />;

  const escena = rol === "administrador" ? "administrador" : pathname.includes("realizar-justificacion") ? "horario" : pathname.includes("historial") ? "historial" : "inicio";
  const icono = escena === "horario" || escena === "historial" ? <MueliLectura /> : <MueliFlotante rol="estudiante" />;
  return <TarjetaConsejosMascota key={escena} icono={icono} consejos={consejosPorEscena[escena]} />;
}
