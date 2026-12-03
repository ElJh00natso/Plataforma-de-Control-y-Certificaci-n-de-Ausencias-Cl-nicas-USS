import { NextResponse } from "next/server";
import { getCurrentSession } from "../../../../lib/auth/currentSession";
import prisma from "../../../../lib/prisma";
import { fromZonedTime } from "date-fns-tz";

const TAMANO_PAGINA = 10;
const ESTADOS = {
  en_revision: ["en_revision", "en revisión", "en revision", "en-revision", "pendiente", "recibida", "recibido"],
  aprobadas: ["aprobada", "aprobado", "aceptada", "aceptado"],
  rechazadas: ["rechazada", "rechazado"],
};

// Aceptamos fechas reales YYYY-MM-DD; el rango corresponde a la fecha de envío.
function fechaValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00.000Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor && valor >= "1900-01-01" && valor <= "9998-12-31";
}

function inicioEnChile(fecha) {
  return fromZonedTime(`${fecha}T00:00:00`, "America/Santiago");
}

function diaSiguiente(fecha) {
  const valor = new Date(`${fecha}T00:00:00.000Z`);
  valor.setUTCDate(valor.getUTCDate() + 1);
  return valor.toISOString().slice(0, 10);
}

/**
 * Contrato de una solicitud para el frontend.
 * @typedef {Object} JustificacionResumen
 * @property {number} id Identificador de la justificación.
 * @property {string} redcapId Identificador del registro asociado en REDCap.
 * @property {string} fecha Fecha de registro en formato ISO 8601 (UTC).
 * @property {string} estado Estado almacenado en la base de datos.
 * @property {string} estudiante Nombre completo del estudiante.
 * @property {string} curso Nombre del curso.
 * @property {string} nrc NRC del curso.
 * @property {string} docente Nombre completo del docente.
 */

export async function GET(request) {
  // Lee la cookie de sesión y verifica su firma con SESSION_SECRET, su formato
  // y su vencimiento. Si falta o no es válida, getCurrentSession devuelve null.
  const sesion = await getCurrentSession();
  if (!sesion) return NextResponse.json({ message: "Debes iniciar sesión." }, { status: 401 });

  // Una sesión válida no basta: solo un administrador puede consultar esta lista.
  if (sesion.role !== "administrador") return NextResponse.json({ message: "Acceso solo para administradores." }, { status: 403 });

  const params = new URL(request.url).searchParams;
  const inicio = (params.get("fecha_inicio") ?? "").trim();
  const termino = (params.get("fecha_termino") ?? "").trim();
  const estado = (params.get("estado") ?? "").trim();
  const estudiante = (params.get("estudiante") ?? "").trim();
  const nrc = (params.get("nrc") ?? "").trim();
  const paginaTexto = params.get("pagina") ?? "1";
  if ((inicio && !fechaValida(inicio)) || (termino && !fechaValida(termino)) || (inicio && termino && inicio > termino)) {
    return NextResponse.json({ message: "Revisa el rango de fechas de envío." }, { status: 400 });
  }
  if ((estado && !Object.hasOwn(ESTADOS, estado)) || estudiante.length > 100 || nrc.length > 50 || !/^[1-9]\d{0,4}$/.test(paginaTexto)) {
    return NextResponse.json({ message: "Los filtros ingresados no son válidos." }, { status: 400 });
  }
  const pagina = Number(paginaTexto);
  const where = {};
  if (inicio || termino) {
    where.fecha = {};
    if (inicio) where.fecha.gte = inicioEnChile(inicio);
    if (termino) where.fecha.lt = inicioEnChile(diaSiguiente(termino));
  }
  if (estado) where.estado = { in: ESTADOS[estado], mode: "insensitive" };
  if (nrc) where.horario = { curso: { nrc: { contains: nrc, mode: "insensitive" } } };
  if (estudiante) {
    // Cada palabra puede coincidir con el nombre o apellido, en cualquier orden.
    where.AND = estudiante.split(/\s+/).map((palabra) => ({
      OR: [
        { estudiante: { nombre: { contains: palabra, mode: "insensitive" } } },
        { estudiante: { apellido: { contains: palabra, mode: "insensitive" } } },
      ],
    }));
  }

  try {
    // La búsqueda ocurre en PostgreSQL sobre todos los registros, no solo los más recientes.
    const [total, justificaciones] = await prisma.$transaction([
      prisma.justificacion.count({ where }),
      prisma.justificacion.findMany({
      where,
      orderBy: [{ fecha: "desc" }, { justificacion_id: "desc" }],
      skip: (pagina - 1) * TAMANO_PAGINA,
      take: TAMANO_PAGINA,
      select: {
        justificacion_id: true, record_id: true, fecha: true, estado: true,
        estudiante: { select: { nombre: true, apellido: true } },
        horario: { select: { curso: { select: { nombre_curso: true, nrc: true, docente: { select: { nombre: true, apellido: true } } } } } },
      },
      }),
    ]);
    // Transformamos las relaciones de Prisma al contrato plano que consume la interfaz.
    // La respuesta exitosa es { justificaciones: JustificacionResumen[] };
    // si no hay registros, justificaciones es un arreglo vacío.
    /** @type {JustificacionResumen[]} */
    const resumenes = justificaciones.map((item) => ({
      id: item.justificacion_id,
      redcapId: item.record_id,
      fecha: item.fecha.toISOString(),
      estado: item.estado,
      estudiante: `${item.estudiante.nombre} ${item.estudiante.apellido}`,
      curso: item.horario.curso.nombre_curso,
      nrc: item.horario.curso.nrc,
      docente: `${item.horario.curso.docente.nombre} ${item.horario.curso.docente.apellido}`,
    }));
    // La respuesta es privada y no debe guardarse en caché.
    return NextResponse.json({ justificaciones: resumenes, paginacion: { pagina, tamano: TAMANO_PAGINA, total, totalPaginas: Math.ceil(total / TAMANO_PAGINA) } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    // El detalle queda en el servidor; el cliente recibe un mensaje general.
    console.error("Error al consultar justificaciones:", error);
    return NextResponse.json({ message: "No fue posible consultar las justificaciones." }, { status: 500 });
  }
}
