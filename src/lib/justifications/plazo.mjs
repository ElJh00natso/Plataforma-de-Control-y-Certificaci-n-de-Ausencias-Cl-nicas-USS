import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

const ZONA = "America/Santiago";
const PLAZO_MS = 48 * 60 * 60 * 1000;
const DIAS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

function restarDias(fecha, dias) {
  const valor = new Date(`${fecha}T00:00:00.000Z`);
  valor.setUTCDate(valor.getUTCDate() - dias);
  return valor.toISOString().slice(0, 10);
}

/** Calcula la ocurrencia semanal más reciente y valida las 48 horas tras su término. */
export function validarPlazoJustificacion({ dia, horaTermino, ahora = new Date() }) {
  const diaNormalizado = typeof dia === "string" ? dia.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() : "";
  const diaHorario = DIAS.indexOf(diaNormalizado);
  if (diaHorario === -1 || !(horaTermino instanceof Date) || Number.isNaN(horaTermino.getTime()) || !(ahora instanceof Date) || Number.isNaN(ahora.getTime())) {
    return { valido: false, motivo: "horario_invalido" };
  }

  // TIME se interpreta como hora de pared; no usamos la zona horaria del servidor.
  const hora = horaTermino.toISOString().slice(11, 19);
  const hoyChile = formatInTimeZone(ahora, ZONA, "yyyy-MM-dd");
  const diaActual = new Date(`${hoyChile}T00:00:00.000Z`).getUTCDay();
  const diasTranscurridos = (diaActual - diaHorario + 7) % 7;
  const fechaClase = restarDias(hoyChile, diasTranscurridos);
  const finClase = fromZonedTime(`${fechaClase}T${hora}`, ZONA);

  // Rechazamos horas locales inexistentes por cambios de horario en vez de adivinarlas.
  if (Number.isNaN(finClase.getTime()) || formatInTimeZone(finClase, ZONA, "yyyy-MM-dd HH:mm:ss") !== `${fechaClase} ${hora}`) {
    return { valido: false, motivo: "horario_invalido" };
  }
  if (ahora.getTime() < finClase.getTime()) return { valido: false, motivo: "clase_no_terminada", fechaClase };

  const fechaLimite = new Date(finClase.getTime() + PLAZO_MS);
  if (ahora.getTime() > fechaLimite.getTime()) return { valido: false, motivo: "plazo_vencido", fechaClase, fechaLimite };
  return { valido: true, fechaClase, finClase, fechaLimite };
}
