import Navbar from "../../components/shared/Navbar";
import Mascota from "../../components/mascota/Mascota";
import { getCurrentSession } from "../../lib/auth/currentSession";

const studentSections = [
  { title: "Inicio", href: "/Estudiante" },
  { title: "Realizar justificación", href: "/Estudiante/realizar-justificacion" },
  { title: "Mis justificaciones", href: "/Estudiante/historial" },
];

export default async function StudentLayout({ children }) {
  const sesion = await getCurrentSession();
  return (
    <div className="min-h-svh bg-[#f8fafc] text-slate-800">
      <Navbar homeHref="/Estudiante" sections={studentSections} title="Justificaciones clínicas" />
      {children}
      {sesion && <Mascota rol="estudiante" usuarioId={sesion.usuario_id} vencimiento={sesion.exp} />}
    </div>
  );
}
