# Plan y decisiones (notas de trabajo)

- App nueva e independiente. Base técnica: copia de `C:\dev\meu-espanhol` (no se toca). Contenido francés: `C:\dev\mi-frances-app` (no se toca; contiene todo lo del HTML `mon-francais_2.html` y más).
- Copias de seguridad: `C:\dev\mon-francais-respaldo-2026-12-28`.
- Interfaz en español; se enseña francés. En datos y código: `fr` = francés, `es` = español, `en` = inglés.
- `scripts/importar.mjs` convierte los datos de `mi-frances-app` en `src/data/gen/*.json`.
- La teoría vive dentro de los módulos de la ruta (`src/ruta/data/*.js`); "Toda la teoría" se construye a partir de ellos, sin duplicar.
- Los ejercicios `treino` de cada módulo alimentan también el banco de práctica (DRILLS); los de `prova` solo salen en evaluaciones.
- Voz: MP3 de Kokoro (ff_siwis, CC BY 4.0) por frase o paquete; si falta, voz del navegador.
- Sin cuentas en la publicación (GitHub Pages); el código de cuentas con Firebase queda preparado.
