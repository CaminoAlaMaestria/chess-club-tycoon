# Interclubs v3 — decisiones, piezas y vida del club

> Documento histórico de v3. Para las reglas actuales de negociación, secretaría técnica y guardados v4, consulta [SECRETARIA_CONTRATOS_V4.md](SECRETARIA_CONTRATOS_V4.md).

## Base y alcance

Preparado sobre `CaminoAlaMaestria/chess-club-tycoon`, commit
`e94a74a178d9027058dc8e95f5842b74644f8aca`.

Rama recomendada: `feat/interclubs-decisions-club-life`.
No se ha hecho push, creado una PR ni cambiado la web publicada.
El repositorio público es la fuente de integración; no se mezclaron las varias copias ZIP de Drive.

## Qué cambia

### 1. Piezas SVG

`ChessBoard` deja de usar glifos Unicode y carga los doce SVG del conjunto **Chessnut** de Alexis Luengas, disponible en Lichess, con licencia Apache 2.0. Funcionan sin fuentes especiales ni CDN. Mantiene coordenadas, casillas a1/h1 correctas y resaltado de última jugada. Se amplían los tableros pulsándolos durante el encuentro.

Licencia y atribución: `src/assets/pieces/chessnut/LICENSE.txt` y `NOTICE.md`.
La licencia se refiere solo a las piezas nuevas: no cambia la licencia del juego ni de los recursos originales. No implica afiliación con Lichess. Los tableros Mérida que ya existían en otras pantallas no se sustituyen.

### 2. Directo con decisiones reales

Antes se sorteaba el resultado y se reproducía un PGN histórico compatible. El nuevo `match.ts` crea una partida legal con `chess.js`, sin fijar el ganador antes de jugar.

- Cuatro tableros, alternancia de colores según local/visitante.
- Libro local de tres aperturas, solo las primeras ocho jugadas completas. Después las continuaciones son dinámicas.
- Hasta tres decisiones por tablero, en los turnos propios a partir de los medios movimientos 16, 40 y 64. Son puntos de intervención programados, no un detector avanzado de momentos críticos. Un mate o unas tablas anteriores pueden terminar un tablero antes.
- El texto de situación utiliza jaque, material, actividad estimada y comparación de rasgos de ambos jugadores.
- Se pausa todo el encuentro al pedir una decisión. Se atienden las decisiones pendientes una a una.
- Opciones: atacar, defender, jugar pasivo, jugar posicional, arriesgarlo todo y simplificar.
- Cada plan modifica la selección de jugadas y el peso de seguridad, actividad, cambios e iniciativa. Las jugadas forzadas pueden coincidir entre varios planes: no se fuerza una diferencia artificial.
- Influyen Elo, rasgos relevantes, forma, moral, fatiga y estado personal de ambos jugadores.
- El plan de riesgo aumenta la variación de los errores; no concede victorias automáticas.
- Los cambios pueden ser malos si el final favorece al rival. No hay una opción universalmente ganadora.
- «Siguiente decisión» acelera hasta la siguiente intervención; nunca responde por el usuario.
- Se conservan ofertas de tablas y firma del acta.
- Posición, historial legal, planes, decisiones y generador aleatorio se guardan en `interclubs-manager-26-live-v1` y se reanudan tras recargar. Velocidad y pausa manual no se conservan. La sesión se borra al firmar el acta o reiniciar el juego.

### Límite deliberado del motor

Es un **simulador de gestión con heurística local**, no Stockfish ni un entrenador de táctica certificado. La selección compara jugadas legales y amenazas de respuesta; no hay búsqueda profunda ni análisis de sacrificios a largo plazo. La cifra de ventaja es una aproximación de material/actividad, no una evaluación profesional en centipeones.

Termina con mate o tablas reglamentarias. Si alcanza 80 jugadas completas, realiza una adjudicación probabilística basada en posición y rendimiento de ambos jugadores, y lo comunica como **adjudicación del simulador**. Nunca etiqueta esa adjudicación como mate, abandono real ni resultado de un PGN histórico.

Para una segunda fase se puede sustituir el evaluador por Stockfish en Web Worker, añadir problemas curados y calibrar la fuerza por Elo. No se ha integrado Stockfish en esta entrega.

### 3. Vida personal y convivencia

`life.ts` añade a cada jugador un estado separado del Elo:

- Semanas de baja médica y recuperación.
- Ánimo personal temporal que se amortigua un 35 % cada semana.
- Conflictos con compañeros y reconciliaciones automáticas.
- Inicio de una relación, boda o separación. Las separaciones pueden causar malestar o alivio; no todas tienen el mismo efecto.
- Las relaciones sentimentales nuevas solo se generan a partir de 18 años.
- Beneficios pactados de docencia y conciliación.

Los eventos ocurren al completar jornadas de liga, no al abrir pantallas. Se procesan una sola vez por temporada/jornada y usan aleatoriedad reproducible. Hay un diario de los últimos 100 eventos y noticias del club.

Las bajas excluyen al jugador de las alineaciones y del entrenamiento esa jornada. Se rellenan los huecos con suplentes disponibles sin duplicarlos. Si faltan jugadores, se registra la incomparecencia de ese tablero; si faltan ambos, se reparte el punto como convención del juego.

Los eventos personales no alteran directamente el Elo o el potencial innato: afectan al rendimiento. La evolución deportiva normal del juego continúa funcionando.

### 4. Ofertas y renovaciones

Desde **Plantilla → Vida del club y contratos**:

- Revisar estado de cada jugador y diario personal.
- Negociar renovaciones antes de que caduque el contrato.
- Recibir ofertas de clubes rivales de la liga con presupuesto y plazas disponibles.
- Comparar sueldo anual, años de contrato, trabajo remunerado en un colegio y flexibilidad para conciliar.
- Las preferencias se derivan de forma estable del jugador: dinero, docencia, conciliación y arraigo pesan de manera diferente.
- Presentar una contraoferta a una oferta externa, o permitir la salida.
- Solo se permite una contraoferta por oferta externa; no se puede repetir hasta obtener una tirada favorable. La decisión de aceptar es determinista.
- Al vencer el plazo sin acuerdo, el jugador puede cambiar de club.
- Si el destino ya no puede pagar o no tiene plaza, la oferta se cancela.
- Con contrato vigente se aplica una compensación de 1,5 veces el sueldo anual, como regla simplificada de rescisión del juego. El destino paga y el club vendedor cobra. Al expirar el contrato no hay compensación.
- El jugador transferido se mueve realmente a la plantilla rival; se limpian alineación, entrenamiento y conflictos del origen. No se duplica al jugador.
- Dos plazas remuneradas de docencia para el club del usuario; sueldo y docencia se incluyen en la nómina. Dar clases añade tres puntos de carga semanal.
- Se rechazan propuestas inválidas o que excedan el compromiso anual asumible con el presupuesto disponible. No se cobra además una prima de renovación: se paga mediante las nóminas del juego.
- No se renueva forzosamente un contrato por tener pocos jugadores. Si dejas marchar a todos, tendrás que fichar; los tableros vacíos se pierden.

La conciliación es una condición contractual valorada al decidir, no una mudanza geográfica simulada. Las relaciones no identifican a personas reales ni requieren datos personales. La escuela tiene dos plazas como regla inicial; no se ha añadido un nuevo editor de edificios o plazas negociables con colegios concretos.

## Guardados y compatibilidad

Formato `saveVersion: 3`, sobre la clave existente `interclubs-manager-26`.

1. Antes de migrar un guardado anterior a v3 se crea `interclubs-manager-26-backup-before-v3`, sin sobrescribir una copia ya existente.
2. La migración añade valores neutros y es idempotente: no genera sucesos, no cambia resultados, Elo, potencial, sueldos ni presupuesto.
3. Los guardados de una versión futura se rechazan sin sobrescribirlos.
4. Si el almacenamiento no permite crear la copia, la carga falla de forma segura conservando el original.
5. El botón existente de descargar copia prioriza la copia anterior a v3.
6. Se mantienen los datos y migraciones anteriores de ligas, cantera, filiales y cuerpo técnico.

**Antes de probar en una partida valiosa, exporta o conserva una copia del guardado.** Cambiar de rama de código no revierte por sí mismo un guardado ya migrado. Para volver a v2 restaura manualmente la copia anterior a v3 después de respaldar también el guardado actual.

## Archivos principales

| Archivo | Responsabilidad |
|---|---|
| `src/game/match.ts` | Jugadas legales, planes, valoración, decisiones y finalización |
| `src/game/life.ts` | Estados personales, ofertas, migración y renovaciones |
| `src/game/types.ts` | Campos opcionales compatibles con guardados antiguos |
| `src/game/engine.ts` | Nóminas, disponibilidad, cierre de jornada y fin de contratos |
| `src/game/store.tsx` | Copia de seguridad, migración y acciones de negociación |
| `src/components/game/MatchLive.tsx` | Directo interactivo, pausa, reanudación y acta |
| `src/components/game/ClubLifePanel.tsx` | Contratos, condiciones y diario en Plantilla |
| `src/components/game/ChessBoard.tsx` | Piezas SVG Chessnut |
| `src/routes/alineacion.tsx` | Exclusión de bajas y selección de suplentes |
| `tests/interclubs.test.ts` | 24 pruebas de reglas |
| `e2e/interclubs.spec.ts` | 4 recorridos en Chromium |
| `.github/workflows/interclubs.yml` | Comprobaciones automáticas en GitHub Actions |

## Instalación y pruebas

Se necesita **Node 22.12 o posterior**. `.nvmrc` selecciona Node 22; Vite/TanStack del proyecto ya requieren una versión moderna.

Con npm:

```bash
npm ci
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:browser
```

El primer test de navegador puede descargar Chromium y sus bibliotecas. El servidor de prueba usa el puerto 5173. Las trazas de fallos quedan en `test-results/` y no se versionan.

Para desarrollo:

```bash
npm run dev -- --host 0.0.0.0
```

Para el entorno que ya usa Bun se actualizó también `bun.lock`:

```bash
bun install --frozen-lockfile
bun run typecheck
bun run test
bun run build
```

No se ha desactivado la protección de 24 horas de `bunfig.toml`. Las dependencias nuevas de pruebas se fijaron a versiones maduras para respetarla. Mantén un solo gestor por instalación; npm usa `package-lock.json` y Bun usa `bun.lock`.

El service worker incluye SVG y el directorio de salida se ajusta a los builds de Lovable y Nitro local. No hay peticiones a Lichess para descargar piezas en tiempo de ejecución. El uso offline completo sigue requiriendo haber instalado/cargado previamente los recursos y páginas del juego.

## Comprobaciones de esta entrega

- Compilación TypeScript sin errores.
- 24 pruebas de reglas superadas.
- 4 pruebas de navegador Chromium superadas: imágenes cargadas y reanudación, jornada completa con acta coherente, migración v2 con copia y contrato en móvil, y bajas médicas con colores de visitante correctos.
- Build de producción generado correctamente, con service worker y caché de recursos.
- Lint de los cuatro módulos nuevos/reescritos sin errores ni advertencias de reglas. No se afirma que el lint global del repositorio previo esté limpio.
- Bloqueo de dependencias de Bun verificado sin modificar sus exclusiones de seguridad.
- No se ha ejecutado GitHub Actions en la cuenta del propietario: el workflow se ejecutará al subir la rama/PR.

## Balance inicial que conviene probar jugando

Esta entrega tiene pruebas funcionales, no un estudio estadístico de equilibrio deportivo o económico. Conviene probar varias temporadas antes de publicarla como definitiva.

Ajustes principales:

- `DECISION_PLIES` y `MAX_PLIES` en `match.ts`.
- Pesos del plan, temperatura de error y adjudicación en `match.ts`.
- Probabilidades semanales en `advanceLife`: enfermedad 3,5 % por jugador, inicio de discusión en el siguiente tramo del 2 %, y oferta externa 2,5 % por adulto elegible. Los demás eventos son excluyentes según el orden de reglas.
- Dos plazas de docencia (`TEACHING_SLOTS`), docencia máxima de 50.000 €/año por propuesta y duración contractual de 1 a 5 años.
- Plazo de dos jornadas completas para ofertas nuevas.

Posibles mejoras posteriores: motor en Web Worker, detección avanzada de posiciones críticas, mediación manual en conflictos, variedad de prioridades y personalidades, calendario de compromisos familiares y escolares, balance estadístico de varios miles de encuentros y exportación de PGN del encuentro generado.
