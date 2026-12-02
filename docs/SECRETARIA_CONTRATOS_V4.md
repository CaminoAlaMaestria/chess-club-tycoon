# Actualización v4 — secretaría técnica y negociación

Base: commit `cf087bcfcad69edd56297d5a358cfc1a6338ab95` del repositorio público, después de fusionar la PR #3.
Rama propuesta: `feat/secretario-contratos-v4`.

El paquete incluye también el [selector de siete estilos de piezas](PIEZAS_INTERCLUBS.md).

Esta actualización sustituye las reglas de negociación descritas en la documentación v3. No añade dependencias ni cambia el workflow de GitHub Actions: se conserva `ubuntu-24.04`, que ya pasó las pruebas en la cuenta del propietario.

## Pantalla de decisión

Se elimina el fondo naranja del aviso y se usa la paleta verde oscura, el panel translúcido y los botones de madera del juego. El directo adopta también el contexto visual `newspaper-page`.

Desaparecen las cifras exactas del rival del texto de situación, de la confirmación del plan y del historial visible. Los mensajes de un encuentro v3 reanudado se filtran al mostrarse para que tampoco revelen valores antiguos. Los rasgos de tus propios jugadores siguen siendo conocidos.

La simulación conserva todos los atributos deportivos internamente: ocultar información no debilita al rival ni cambia las reglas de las jugadas. Sigue siendo el motor heurístico local de v3, no Stockfish.

## Secretario técnico existente: informes del rival

No se crea un puesto de analista. Se usa `secretario`, el puesto ya disponible en Departamento técnico.

| Nivel | Informe visible |
|---|---|
| Sin secretario | Nombre, edad y Elo, datos públicos |
| 42–59 | Táctica y finales, intervalos de 40 puntos |
| 60–74 | Además aperturas y juego posicional, intervalos de 20 puntos |
| 75–89 | Ocho especialidades deportivas, intervalos de 10 puntos |
| 90–93 | Ocho especialidades, intervalos de 5 puntos; forma, carga y moral deportiva en categorías aproximadas |

Los intervalos contienen el valor real, son estables y se afinan de forma anidada: recargar o abrir varias veces no permite obtener muestras diferentes y promediarlas. Por ejemplo, una táctica de 67 puede verse como 40–80, luego 60–80, 60–70 y finalmente 65–70. No se muestra el valor interno exacto.

- **Preparar alineación**: estudio del próximo rival antes de jugar, con toda su plantilla conocida. Se advierte que la alineación puede cambiar.
- **Durante el encuentro**: cada plan muestra tu rasgo y la observación autorizada del rival, o «Sin observar».
- **Todas las ligas**: se elimina el PM exacto de la ficha rival y se reutiliza el informe del secretario. Se conserva el requisito anterior de tener secretario para desplegar otras plantillas.
- No se revela la vida sentimental, salud privada ni potencial máximo de los rivales por el informe.
- La plantilla propia y los agentes libres en el mercado siguen usando sus fichas de información conocidas.

No hay una nueva moneda ni un tiempo de espera para elaborar el informe: el empleado contratado y su nivel determinan directamente la información. La niebla de información es una regla de interfaz de un juego local, no cifrado contra quien inspeccione su propio guardado.

## Cuerpo técnico: edad, contratos y mercado

El juego ya tenía edad y contratos de técnicos; esta entrega conecta esas reglas con la negociación del sueldo real y las hace visibles.

- La edad y los años restantes avanzan al pasar de temporada, no cada semana.
- Jubilación a los 70 años. No se permite firmar más allá de esa edad.
- Al vencer el contrato sin renovación, el puesto queda vacante; si no se ha jubilado, el técnico vuelve al mercado inicial de la nueva temporada hasta la siguiente renovación semanal del mercado.
- Se avisa durante la temporada cuando queda un año de contrato.
- Al perder/despedir al entrenador principal se desactiva el entrenamiento automático.
- Renovar sustituye la duración restante por la acordada: no añade cinco años ilimitadamente. No se permite acortar lo vigente.
- La renovación pide subir el sueldo por jornada según el porcentaje que el técnico ya tenía (1–20 %), además de negociar una prima.
- Una firma de renovación por persona y temporada evita pagar y aumentar contratos repetidamente por doble clic.

### Mercado semanal ponderado

Tras cada jornada de liga completada se generan dos candidatos por puesto. No se regenera al entrar en una pantalla ni usa siete días del reloj real. No se ha añadido avance semanal nuevo a los amistosos de pretemporada.

Distribución al generar cada candidato:

- 70 %: nivel 42–59.
- 23 %: nivel 60–74.
- 6,5 %: nivel 75–89.
- 0,5 %: nivel 90–93.

No son cupos garantizados por semana: puede no aparecer ningún técnico de élite durante muchas jornadas. El mercado guardado anterior a v4 se conserva hasta la siguiente renovación natural; no se destruyen las ofertas que el usuario ya estaba viendo.

### Técnicos de otros clubes y cláusulas

En cada puesto vacante aparece **Buscar en otros clubes**. Se crea una cartera persistente de empleados de los rivales de tu liga, con puesto, edad, nivel y años restantes. No es un nuevo mercado de todos los clubes del mundo.

Al contratar:

1. Negocias prima, sueldo por jornada y duración con la persona.
2. Pagas también al club de origen una cláusula fija visible, no negociable:
   `0,6 × (prima de referencia + 14 × sueldo por jornada) × años restantes`.
3. La cláusula se descuenta de tu presupuesto y se ingresa en el del origen.
4. Se elimina al empleado de la cartera rival y pasa a tu puesto, sin duplicarlo.
5. El club de origen no lo recupera al recargar ni recibe automáticamente un sustituto esa misma semana. Las vacantes rivales se completan al iniciar la temporada siguiente.

Si ya tienes empleado en ese puesto, debes despedirlo antes de negociar una incorporación. La capa de empleados rivales sirve para el mercado y las cláusulas; no se ha reescrito toda la IA para simular nóminas, contratación y efectos deportivos individuales de sus once puestos. Los efectos del personal que fichas sí se aplican a tu club mediante el sistema existente.

## Negociación bilateral: jugadores y técnicos

Ya no se limita a aceptar/rechazar una única cifra. Las propuestas insuficientes devuelven condiciones concretas que se pueden copiar con **Usar condiciones solicitadas**, modificar y presentar de nuevo.

- Hasta **tres propuestas válidas** por negociación.
- Una propuesta que ya satisface las condiciones puede aceptarse a la primera.
- Las contrapropuestas hacen concesiones limitadas; no hay una tirada aleatoria repetible.
- Condiciones absurdas, presupuesto insuficiente o falta de plazas se rechazan antes de consumir un intento.
- Se guardan intentos, mensaje, estado y contrapropuesta en el guardado; recargar no reinicia la negociación.
- Aceptar la contrapropuesta copia sus valores al formulario; aún hay que pulsar el botón de presentar contrato. Si cambian presupuesto o plazas, se vuelven a comprobar.
- Tras tres rechazos se cierra la conversación. Para renovaciones propias sin oferta externa puede reabrirse en otra semana de liga; las retenciones mantienen el límite para toda esa oferta externa.
- No se reabre una firma ya aceptada esa temporada para la misma persona y tipo de renovación.

### Jugadores

- **Mercado → agente libre → Negociar incorporación**: sueldo, años, docencia y conciliación. La ficha de incorporación deportiva se sigue calculando por el sistema existente y no se negocia en este formulario.
- **Plantilla → Contrato y condiciones**: renovación con contrapropuesta y preferencias personales.
- **Ofertas externas**: hasta tres propuestas antes de vencer el plazo. Se mantiene la valoración de docencia, arraigo, conciliación y duración, no solo el sueldo. La salida sigue resolviéndose al terminar la jornada del plazo. Una negociación v3 ya marcada como agotada se conserva cerrada, no se regalan nuevos intentos.
- Se mantienen dos plazas de docencia, máximo 50.000 €/año por propuesta y de 1 a 5 años de duración.
- No se permite acortar una renovación vigente ni rebajar el sueldo de un jugador propio para forzar una firma con menos salario.

### Técnicos

Se negocian **sueldo por jornada**, **duración total** y **prima**, tanto en fichajes libres/de rivales como en renovaciones. La cláusula al club rival es adicional y fija. El sueldo acordado sustituye el anterior y se usa realmente en las siguientes nóminas; no es solo texto.

### Presupuesto

Antes de aceptar se comprueba de manera conservadora:

`costes inmediatos + salario/docencia anual de jugadores + 14 × sueldos semanales de técnicos ≤ presupuesto disponible`.

La prima, ficha y cláusula se cobran de inmediato. Los salarios se pagan por las nóminas normales; no se cobran dos veces ni se bloquean en una cuenta aparte. Los ingresos futuros no se anticipan para autorizar un contrato. Es un control de viabilidad del juego, no una contabilidad profesional.

## Migración v4 y copias

- Se mantiene la clave `interclubs-manager-26`, con `saveVersion: 4`.
- Antes de migrar se guarda el JSON original en `interclubs-manager-26-backup-before-v4`, sin sobrescribir una copia ya existente.
- Se conservan plantillas, sueldos, presupuestos, contratos, resultados, vida personal y empleados existentes.
- Se añaden carteras rivales y registros de negociación con valores iniciales estables. La migración es idempotente.
- Se rechazan guardados de versiones posteriores a v4, sin sobreescribirlos.
- El botón de copia prioriza ahora la copia anterior a v4, y conserva como alternativas las copias v3/v2.
- No se borra la sesión en directo de v3: puede reanudarse, con los mensajes antiguos ocultando las cifras del rival.

No restaures una versión vieja del código sobre un guardado v4 sin conservar también el estado actual y restaurar explícitamente su copia anterior. No borres el almacenamiento del navegador para actualizar.

## Instalación y comprobación

Node 22.12 o superior. Sin nuevas dependencias; se mantienen ambos lockfiles.

```bash
npm ci
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:browser
```

`typecheck` incluye ahora código del juego, pruebas y configuración de Playwright mediante `tsconfig.tests.json`.

Resultados locales de la entrega:

- **49 pruebas de lógica superadas** (24 anteriores + 20 de gestión + 5 del selector de piezas).
- **11 recorridos Chromium superados** (4 anteriores + 6 de gestión + 1 del selector de piezas).
- TypeScript: correcto en aplicación y pruebas.
- Producción: compilación correcta y service worker generado (45 recursos precargados).
- Lint dirigido de módulos nuevos/reescritos: sin errores ni advertencias de reglas. No se afirma haber corregido todos los avisos históricos del proyecto.

Incluye pruebas de informes por nivel, intervalos estables, migración con conservación de empleados y dinero, renovación de sueldo real, jubilación/vencimiento, rareza del mercado, traspaso de técnico y compensación, negociación con recarga, límite de intentos, presupuesto combinado, contratación de jugador en móvil y no revelación de atributos del rival.

El balance de precios, salarios, probabilidades y nivel de información es inicial: conviene jugar varias temporadas antes de darlo por calibrado.
