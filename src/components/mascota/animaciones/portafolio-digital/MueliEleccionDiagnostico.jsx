import styles from "./MueliEleccionDiagnostico.module.css";
/** Mascota de la elección periodontal: mira a ambos lados hasta elegir un diagnóstico. */
export default function MueliEleccionDiagnostico({ direccion }) {
    const mirada = direccion === "gingivitis" ? styles.izquierda : direccion === "periodontitis" ? styles.derecha : "";
    const descripcion = direccion === "" ? "ambas opciones" : direccion;
    return (<svg className={`${styles.mueli} ${mirada}`} viewBox="-3 -34 134 162" role="img" aria-label={`Mueli mira hacia ${descripcion}`}>
      <g className={styles.pregunta} aria-hidden="true">
        <path d="M58 -22C58 -25.5 61 -28 65 -28C69.5 -28 72 -25.5 72 -22 C72 -18 69 -16.5 66.5 -14.5Q64 -12.5 64 -10" fill="none" stroke="#102B42" strokeWidth="3.8" strokeLinecap="round"/>
        <circle cx="64" cy="-3.8" r="2" fill="#102B42"/>
      </g>
      <g className={styles.cuerpo} strokeLinecap="round" strokeLinejoin="round">
        <path d="M64 16C54 16 49 7 36 8C20 9 12 26 13 45 C14 58 22 67 25 80C28 92 32 108 40 110 C49 112 50 96 55 87C59 79 67 79 72 87 C77 96 78 112 87 110C95 108 99 92 103 79 C107 65 115 55 115 42C115 24 105 8 91 8 C79 7 74 16 64 16Z" fill="#FFFEFA" stroke="#102B42" strokeWidth="5.6"/>
        <path d="M100 17C111 24 116 38 109 56C106 64 102 73 100 81 C97 91 93 104 88 106C84 108 82 102 81 97 C90 95 92 81 97 68C106 49 107 28 100 17Z" fill="#E7F4FC"/>
        <g fill="#BCDFF2"><ellipse cx="33" cy="64" rx="6.4" ry="3.4"/><ellipse cx="95" cy="64" rx="6.4" ry="3.4"/></g>
        <path d="M39 33Q45 28 51 31M76 33Q82 31 88 34" fill="none" stroke="#102B42" strokeWidth="2.5"/>
        <g fill="#FFFEFA" stroke="#102B42" strokeWidth="2.2"><ellipse cx="46" cy="49" rx="10" ry="12"/><ellipse cx="82" cy="49" rx="10" ry="12"/></g>
        <g className={styles.pupilas}>
          <g fill="#102B42"><ellipse cx="46" cy="49" rx="4.5" ry="5.8"/><ellipse cx="82" cy="49" rx="4.5" ry="5.8"/></g>
          <g fill="#FFFEFA"><circle cx="47.2" cy="47.3" r="1.35"/><circle cx="83.2" cy="47.3" r="1.35"/></g>
        </g>
        {/* Monturas fijas: las pupilas se mueven detrás de los lentes rojos. */}
        <g fill="none" stroke="#B71C3B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <rect x="34" y="36" width="24" height="27" rx="8"/>
          <rect x="70" y="36" width="24" height="27" rx="8"/>
          <path d="M58 43Q64 39 70 43M34 43L27 40M94 43L101 40"/>
        </g>
        <path d="M58 70Q62 66 67 69Q69 70 72 68" fill="none" stroke="#102B42" strokeWidth="3"/>
      </g>
    </svg>);
}
