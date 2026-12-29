# Mon Français

App para que hispanohablantes aprendan francés. Interfaz en español (tú); se enseña francés. Es independiente de `C:\dev\meu-espanhol` y de `C:\dev\mi-frances-app`: esos proyectos solo se leen, nunca se modifican.

## Comandos
- `npm run build` → `dist/mon-francais.html`; `npm run validate`; `npm run publicar` (pide permiso antes: es público).
- Después de cambiar algo: build, validate y las pruebas afectadas (lista en README). Máximo dos navegadores a la vez.
- `node scripts/correr.mjs archivo.mjs` ejecuta scripts que importan JSON o JSX.

## Dónde está cada cosa
- `src/ruta/data/<nivel>.js`: los 112 módulos en un formato de texto que lee `lector.js`. `src/ruta/recorrido.js`: orden, desbloqueo y recomendaciones.
- `src/examenes/`: DELF, DALF, TCF y TEF. `data/` tiene el contenido; `info.jsx`, los formatos y las fuentes, con la fecha de consulta.
- `src/data/`: palabras, verbos, lecturas, escuchas, conversaciones, sonidos. `gen/*.json` viene de la app de origen; lo nuevo va en los `.js`. `vocab-base.js`: palabras fundamentales añadidas; `glosario.js`: traducción de las lecturas al tocar.
- `src/logic/`: sesiones, progreso, conjugación, voz. `src/cloud/`: cuentas (solo con `build:web`).
- `scripts/audio/`: `frases.mjs` reúne lo que se dice, `regrabar.py` graba con la voz nueva y comprueba cada toma (se puede cortar y repetir), `empaquetar.mjs` hace los paquetes con la mejor grabación disponible. `generar.py` es el grabador anterior (Kokoro).

## Reglas
- En los datos, `fr` = francés, `es` = español, `en` = inglés.
- En los ejercicios, la primera opción es la correcta; la pantalla baraja. Todo fallo lleva una explicación en español.
- No cambiar las claves de localStorage (`progreso-mon-francais-v1`, `mon-francais-*`) ni los ids de módulos: se perdería el progreso.
- Los ejercicios de examen son originales: nunca presentarlos como oficiales.
- Nada de contraseñas ni claves en el código. `.env` no se sube.
- Una frase nueva sin grabar suena con la voz del aparato hasta volver a grabar.
