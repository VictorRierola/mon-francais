# Mon Français

**Web: https://victorrierola.github.io/mon-francais/**

Curso de francés para hispanohablantes, del A1 al C2, con preparación para DELF, DALF, TCF y TEF. La interfaz está en español; el vocabulario trae también la traducción al inglés. Funciona en cualquier navegador, en móvil y en ordenador.

- **Mi ruta de francés**: 112 módulos ordenados del A1 al C2. Cada uno tiene explicación, ejemplos, errores frecuentes, vocabulario, verbos, ejercicios con solución explicada, práctica de las cuatro destrezas y evaluación. Cada nivel acaba con su evaluación final. La matriz está en [docs/COBERTURA.md](docs/COBERTURA.md).
- Prueba de nivel, repaso espaciado, metas diarias y recomendaciones según los fallos.
- Más de 2.500 palabras y 365 verbos conjugados en todos los tiempos.
- Curso de pronunciación, lecturas y escuchas con transcripción, conversaciones, escritura y habla con grabadora.
- Sección de exámenes con simulacros. Los ejercicios son originales, no oficiales.
- El progreso se guarda en el navegador y se puede exportar e importar. La versión con cuentas, que lo sincroniza entre aparatos, está programada y probada en local, pero no publicada.

## Instalar y desarrollar

Hace falta Node.js 22 o posterior.

```bash
npm ci
npm run build        # dist/mon-francais.html: un solo archivo que se abre con doble clic (usa la voz del aparato)
npm run validate     # comprueba todo el contenido y el conjugador
```

## Publicar

```bash
npm run publicar     # valida, compila dist-pages/ y lo sube a la rama gh-pages
```

Subir cambios a `main` no publica. Actualizar la web no borra el progreso de nadie.

Las grabaciones (`audio/`) no están en `main`; viajan ya empaquetadas en `gh-pages`. Se preparan con `npm run audio` y `scripts/audio/generar.py`.

## Pruebas

Usan el Chrome instalado. Con poca memoria, no más de dos a la vez.

```bash
npm run build
npm run test:ruta -- A1 A2         # recorre los módulos como estudiante; también «general»
npm run cobertura                  # rehace docs/COBERTURA.md con esos resultados
npm run test:flujos                # uso real: inicio, nivel, sesiones, copia de seguridad…
npm run test:examenes              # todos los ejercicios de examen y los seis simulacros
npm run test:pantallas             # abre todos los enlaces a 1280 y 320 px
node scripts/correr.mjs tests/solapamiento.mjs 320   # nada se tapa ni se corta (necesita RUTAS del rastreo)
npm run test:banco                 # los 858 ejercicios de práctica, fallados y acertados
npm run test:sonido                # las grabaciones suenan de verdad (necesita npm run build:pages)
npm run test:unir                  # unión del progreso de dos aparatos
```

`APP_URL=https://…` repite las pruebas contra la web publicada.

### Cuentas

`npm run build:web` crea `dist-web/` con cuentas de Firebase; lee los datos de `.env` (copia `.env.example`). Para probarlas sin proyecto propio, con Java 11 o posterior:

```bash
node scripts/build-web.mjs --emulador
npx firebase-tools@14 emulators:exec --project demo-mon-francais "node scripts/correr.mjs tests/cuentas.mjs recorrido"
```

Grupos: `reglas`, `recorrido`, `aparatos`, `perfil` y `anchos`.

## Créditos

Voces sintéticas: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) de Supertone (pesos con licencia OpenRAIL-M). Lo que aún no se ha regrabado usa [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), con la voz del corpus SIWIS (CC BY 4.0). Verificador de pronunciación: [wav2vec2-french-phonemizer](https://huggingface.co/Cnam-LMSSC/wav2vec2-french-phonemizer-v2). Conjugaciones contrastadas con `french-verbs-lefff`. Tipografías Bricolage Grotesque y Literata (OFL).
