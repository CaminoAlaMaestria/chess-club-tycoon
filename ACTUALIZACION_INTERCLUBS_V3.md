# Actualización de Interclubs lista para GitHub

Se han preparado cambios reales sobre tu repositorio público:
`https://github.com/CaminoAlaMaestria/chess-club-tycoon`.

**No se ha subido nada a GitHub ni cambiado la app publicada.**

## Qué recibes

- **`actualizacion-github.zip`**: opción recomendada. Incluye solo los archivos nuevos/modificados, un parche y estas instrucciones.
- **`chess-club-tycoon-v3-completo.zip`**: copia completa del código del proyecto con la actualización incorporada; no contiene `.git`, dependencias instaladas ni carpetas generadas.
- **`interclubs-v3.patch`**: el mismo cambio, para aplicarlo con Git.

Base exacta: `e94a74a178d9027058dc8e95f5842b74644f8aca`.
Rama sugerida: `feat/interclubs-decisions-club-life`.

## Incluido

1. Piezas SVG Chessnut, un conjunto disponible en Lichess, con su licencia y atribución.
2. Encuentros con jugadas legales y hasta tres decisiones por tablero: atacar, defender, jugar pasivo, posicional, arriesgarlo todo o simplificar.
3. Influencia de ambos jugadores: Elo, rasgos, forma, fatiga, moral y estado personal.
4. Enfermedades, recuperación, discusiones, reconciliaciones, parejas, bodas y separaciones.
5. Ofertas de otros clubes y negociación de sueldo, duración, docencia en un colegio y conciliación familiar.
6. Salidas reales de jugadores, compensaciones, nóminas y control del presupuesto.
7. Migración del guardado con copia de seguridad y reanudación del encuentro tras recargar.
8. Pruebas automatizadas y un workflow de GitHub Actions.

**Importante:** el motor es una primera simulación estratégica local, no Stockfish. Los puntos de decisión están programados y la evaluación es heurística. Al alcanzar 80 jugadas se puede adjudicar el resultado; la interfaz lo identifica expresamente. No se afirma que el balance deportivo/económico de varias temporadas ya esté calibrado.

## Opción A — Desde la web de GitHub, sin terminal

1. Descarga y descomprime **`actualizacion-github.zip`**.
2. Abre tu repositorio en GitHub.
3. En el selector de ramas, crea `feat/interclubs-decisions-club-life` a partir de la rama actual.
4. Pulsa **Add file → Upload files**.
5. Arrastra el **contenido** de la carpeta `archivos/` del ZIP: las carpetas `src`, `docs`, `.github`, `tests`, `e2e` y los archivos de la raíz. Activa la visualización de archivos ocultos para incluir `.github`, `.gitignore` y `.nvmrc`.
6. **No subas la carpeta `archivos` como una carpeta más ni el ZIP como un único archivo de código.** Hay que conservar las rutas relativas del proyecto.
7. Confirma los cambios en la rama nueva.
8. Abre una **Pull Request** hacia tu rama principal. Revisa las diferencias y espera a que termine el workflow de pruebas.
9. Cuando esté revisado, fusiona la PR. Comprueba la sincronización de la rama conectada a tu constructor y su proceso de publicación.

Si tu repositorio ha cambiado desde la base indicada, no sobrescribas sin revisar: usa el parche con Git o resuelve las diferencias en la PR. La copia completa es una referencia de la versión preparada, no una invitación a reemplazar cambios posteriores.

## Opción B — Con Git (más segura si ya manejas ramas)

Guarda el parche fuera de la carpeta del repositorio. Estos comandos parten de una copia nueva; si ya trabajas en el proyecto, guarda antes tus cambios locales.

```bash
git clone https://github.com/CaminoAlaMaestria/chess-club-tycoon.git
cd chess-club-tycoon
git switch -c feat/interclubs-decisions-club-life e94a74a178d9027058dc8e95f5842b74644f8aca

# Sustituye la ruta por la ubicación real donde descomprimiste el parche.
git apply --check ../interclubs-v3.patch
git apply --index ../interclubs-v3.patch
```

Revisa y prueba con **Node 22.12 o posterior**:

```bash
npm ci
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:browser
```

Después, si está todo correcto:

```bash
git commit -m "Añade decisiones interclubs y vida del club"
git push -u origin feat/interclubs-decisions-club-life
```

Abre la PR en GitHub. **No hace falta usar `push --force`, borrar el repositorio ni reescribir su historial.**

El proyecto también conserva su flujo con Bun y un `bun.lock` actualizado. Se mantiene la protección de paquetes recién publicados de `bunfig.toml`; no se han ampliado sus exclusiones. Consulta `docs/INTERCLUBS_V3.md` para los comandos de Bun.

## Cómo probarlo en el juego

- **Temporada → Jugar jornada**: pulsa «Siguiente decisión» para llegar a una intervención. Responde en cada tablero. Puedes ampliar el tablero pulsándolo. La firma del acta solo se activa cuando han terminado los cuatro.
- **Plantilla → Vida del club y contratos**: revisa estados, renueva contratos y responde a ofertas externas.
- Los acontecimientos personales y ofertas aparecen al terminar jornadas, no al abrir pantallas. En una partida nueva es normal que el diario esté vacío.
- **Alineación**: las bajas médicas no se pueden seleccionar. La alineación automática busca suplentes disponibles.
- Si permites salidas y no fichas suficientes sustitutos, habrá tableros por incomparecencia. Ya no se renueva a los jugadores contra su voluntad solo para completar la plantilla.

## Guardados: precaución importante

El formato pasa a v3. Antes de migrar se guarda una copia local con la clave:

`interclubs-manager-26-backup-before-v3`

Conserva una copia de tu partida antes de probar con datos importantes. Volver a una rama antigua no restaura automáticamente el guardado anterior. No borres los datos de la aplicación para actualizarla.

## Validación realizada

- TypeScript: sin errores.
- Pruebas de reglas: **24 superadas**.
- Pruebas en Chromium: **4 superadas**.
- Build de producción: correcto, con service worker generado.
- Lint de los cuatro módulos nuevos/reescritos: sin errores ni advertencias de reglas.
- Parche contrastado con la base del repositorio.

GitHub Actions no se ha ejecutado todavía en tu cuenta: lo hará cuando subas los cambios. Antes de publicar para todos conviene probar varias temporadas y ajustar el equilibrio de resultados, sucesos y contratos.

El detalle técnico, las reglas económicas y las limitaciones están en **`docs/INTERCLUBS_V3.md`** dentro del proyecto actualizado.
