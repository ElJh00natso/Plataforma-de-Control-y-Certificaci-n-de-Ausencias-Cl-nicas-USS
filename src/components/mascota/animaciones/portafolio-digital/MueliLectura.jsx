import styles from "./MueliLectura.module.css";
/** Variante de Mueli para el portafolio: flota y parpadea mientras lee. */
export default function MueliLectura() {
    const cubierta = "M29 76Q47 70 65 82Q84 68 102 73L106 103Q86 102 65 114Q48 103 33 106Z";
    return (<svg className={styles.mueli} viewBox="0 0 128 136" role="img" aria-label="Mueli flota mientras lee un cuaderno celeste">
      <ellipse className={styles.sombra} cx="64" cy="126" rx="23" ry="3.5" fill="#9DBFD3"/>

      <g className={styles.pose} strokeLinecap="round" strokeLinejoin="round">
        <g>
          <path d="M64 16C54 16 49 7 36 8C20 9 12 26 13 45 C14 58 22 67 25 80C28 92 32 108 40 110 C49 112 50 96 55 87C59 79 67 79 72 87 C77 96 78 112 87 110C95 108 99 92 103 79 C107 65 115 55 115 42C115 24 105 8 91 8 C79 7 74 16 64 16Z" fill="#FFFEFA" stroke="#102B42" strokeWidth="5.6"/>
          <path d="M100 17C111 24 116 38 109 56C106 64 102 73 100 81 C97 91 93 104 88 106C84 108 82 102 81 97 C90 95 92 81 97 68C106 49 107 28 100 17Z" fill="#E7F4FC"/>
          <g fill="#BCDFF2">
            <ellipse cx="34" cy="60" rx="6.4" ry="3.4"/>
            <ellipse cx="93" cy="60" rx="6.4" ry="3.4"/>
          </g>
          <g className={styles.ojos}>
            <g fill="#102B42">
              <ellipse cx="47" cy="49" rx="5.6" ry="7.5"/>
              <ellipse cx="81" cy="49" rx="5.6" ry="7.5"/>
            </g>
            <g fill="#FFFEFA">
              <circle cx="48.4" cy="51.4" r="1.6"/>
              <circle cx="82.4" cy="51.4" r="1.6"/>
            </g>
          </g>
          {/* El marco queda fijo mientras los ojos parpadean detrás. */}
          <g fill="none" stroke="#B71C3B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <rect x="35" y="39" width="24" height="20" rx="9"/>
            <rect x="69" y="39" width="24" height="20" rx="9"/>
            <path d="M59 46Q64 43 69 46M35 43L25 40M93 43L103 40"/>
          </g>
          <path d="M59 58Q64 64 70 58" fill="none" stroke="#102B42" strokeWidth="2.9"/>
        </g>

        <g transform="translate(3 0) rotate(-6 65 91)" stroke="#102B42">
          <path d="M32 72Q49 64 65 76Q82 63 99 69L103 93 Q85 93 65 104Q49 95 34 99Z" fill="#FFFEFA" strokeWidth="3.4"/>
          <path d={cubierta} fill="#BCDFF2"/>
          <path d="M77 87Q85 82 93 82M77 93Q83 89 89 89" fill="none" stroke="#557F9A" strokeWidth="2.2"/>

          <path d={cubierta} fill="none" strokeWidth="4.6"/>
          <path d="M65 82V113" fill="none" strokeWidth="3.2"/>

          <g fill="#FFFEFA" strokeWidth="3">
            <path d="M32 84C27 83 26 87 27 91C28 96 32 99 36 97C40 95 38 87 32 84Z"/>
            <g transform="translate(104 88)">
              <path d="M-1 -7C4 -8 6 -4 5 0C4 5 1 8-3 6C-7 4-6 -4 -1 -7Z"/>
            </g>
          </g>
        </g>
      </g>
    </svg>);
}
