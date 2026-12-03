"use client";
import { useEffect, useId } from "react";
import styles from "./MueliSaludo.module.css";
import AccesoriosMueliEstudiante from "./AccesoriosMueliEstudiante";
import AccesoriosMueliDocente from "./AccesoriosMueliDocente";
/** Mueli aparece en la bienvenida, agita la mano y se esconde. */
export default function MueliSaludo({ rol, onTerminar }) {
    const siluetaId = useId();
    const recorteId = useId();
    useEffect(() => {
        // Sin animaciones, pasamos directamente al círculo de consejos.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
            onTerminar();
    }, [onTerminar]);
    return (<div role="status" aria-label={`Mueli ${rol} te saluda`} className={styles.escena}>
      <span className={styles.globo} aria-hidden="true">¡Hola!</span>
      {/* El margen izquierdo del viewBox deja espacio para la mano al girar. */}
      <svg className={styles.saludo} viewBox="-20 0 165 128" aria-hidden="true">
        <defs>
          <path id={siluetaId} d="M64 16 C54 16 49 7 36 8 C20 9 12 26 13 45 C14 58 22 67 25 80 C28 92 32 108 40 110 C49 112 50 96 55 87 C59 79 67 79 72 87 C77 96 78 112 87 110 C95 108 99 92 103 79 C107 65 115 55 115 42 C115 24 105 8 91 8 C79 7 74 16 64 16Z"/>
          <clipPath id={recorteId}><use href={`#${siluetaId}`}/></clipPath>
        </defs>
        <g className={styles.entrada} onAnimationEnd={(evento) => {
            // El brazo también anima: esperamos solo el final de la entrada y salida.
            if (evento.target === evento.currentTarget)
                onTerminar();
        }}>
          <g transform="translate(29 8) rotate(-9 64 66)">
            <g className={styles.brazo} stroke="#102B42" strokeLinecap="round" strokeLinejoin="round">
              <path d="M25 69Q7 73-8 49" fill="none" strokeWidth="5.8"/>
              <path d="M-8 53 C-14 54-19 50-22 44 L-29 31 C-32 25-26 22-23 27 L-18 35 L-25 19 C-28 13-21 10-18 16 L-12 29 L-15 15 C-16 9-9 8-8 14 L-4 33 L-1 29 C3 24 9 28 6 33 L2 41 C1 48-3 52-8 53Z" fill="#FFFEFA" strokeWidth="3.6"/>
              <path d="M-4 34Q-10 35-11 41" fill="none" strokeWidth="2"/>
            </g>
            <use href={`#${siluetaId}`} fill="#FFFEFA"/>
            <path d="M89 1C110 15 106 48 99 63 C93 76 94 99 80 108L80 118H120V1Z M14 60C21 68 27 77 30 91 C34 102 38 105 46 106L44 115H16Z" fill="#E7F4FC" clipPath={`url(#${recorteId})`}/>
            <use href={`#${siluetaId}`} fill="none" stroke="#102B42" strokeWidth="5.8" strokeLinejoin="round"/>
            <g fill="#102B42">
              <ellipse cx="47" cy="52" rx="5.6" ry="7.3"/>
              <ellipse cx="81" cy="52" rx="5.6" ry="7.3"/>
              <path d="M55 62Q64 65 73 62Q76 61 75 65 Q73 75 64 75Q55 75 53 65Q52 61 55 62Z"/>
            </g>
            <g fill="#FFFEFA"><circle cx="48.5" cy="49.5" r="1.7"/><circle cx="82.5" cy="49.5" r="1.7"/></g>
            <g fill="#BCDFF2"><ellipse cx="34" cy="63" rx="6.8" ry="3.6"/><ellipse cx="94" cy="63" rx="6.8" ry="3.6"/></g>
            {rol === "docente" ? <AccesoriosMueliDocente /> : <AccesoriosMueliEstudiante />}
          </g>
        </g>
      </svg>
    </div>);
}
