# Actualización acumulativa v4 — piezas, secretario técnico y contratos

Este paquete se aplica sobre la versión que ya fusionaste en la PR #3, commit:
`cf087bcfcad69edd56297d5a358cfc1a6338ab95`.

**Este ZIP sustituye al v4 anterior e incluye también las piezas. No subas ambos paquetes.** No está subido a GitHub ni publicado en Lovable. No vuelvas a subir el ZIP v3 anterior.

## Incluido

- **Selector de siete estilos durante el encuentro**: Chessnut, Cburnett, Mérida, Staunton 3D, Fantasía, Angular (alternativa a Alpha) y Costa (alternativa a California). Se aplica a los cuatro tableros y guarda la elección en el dispositivo.
- Los originales Alpha y California **no se incluyen**, por restricciones de uso comercial; el usuario confirmó monetización. Angular y Costa son dibujos originales independientes. Se incluyen licencias y fuentes de todos los recursos nuevos.

- Panel de decisión con verde oscuro, panel translúcido y botones de madera del juego, sin el fondo naranja.
- Se ocultan las cifras internas de rivales, también en el historial de un encuentro antiguo reanudado.
- Se usa el puesto existente de **secretario técnico** para estudiar rivales antes del encuentro y consultar sus rasgos durante él.
- El nivel del secretario determina el número de especialidades visibles y la precisión de los intervalos. Incluso el nivel experto ve estimaciones, no cifras exactas.
- Técnicos con jubilación a los 70 años, fin de contrato y renovación con aumento real de sueldo.
- Mercado de técnicos renovado tras cada semana de liga jugada, con modestos mucho más frecuentes que los de élite.
- Técnicos de los clubes rivales de tu liga: se puede ficharlos pagando una cláusula fija al origen y negociando con la persona.
- Jugadores y técnicos pueden pedir condiciones concretas y contraofertar en contratos nuevos y renovaciones.
- Hasta tres propuestas válidas por negociación, persistentes al recargar.
- Copia del guardado antes de migrar a v4; se conservan empleados, plantillas, presupuesto y contratos.

**Probado localmente:** 49 pruebas de lógica, 11 recorridos Chromium, TypeScript y build de producción correctos.
No es todavía una calibración del balance económico de varias temporadas. Los empleados rivales forman una cartera de mercado; no se ha reescrito la IA de personal y nóminas de todo el mundo.

## Subida desde la web de GitHub

1. Descomprime `actualizacion-v4-piezas-y-contratos.zip`.
2. En GitHub, abre tu repositorio y selecciona `main`.
3. Crea una **nueva rama desde main**:
   ```text
   feat/secretario-contratos-v4
   ```
4. En esa rama, abre **Add file → Upload files**.
5. En Windows, entra dentro de la carpeta `archivos` extraída y arrastra **todo su contenido**, no la carpeta contenedora ni el ZIP.
6. Las rutas deben empezar por `src/`, `tests/`, `e2e/`, `docs/` o ser archivos de raíz como `package.json` y `tsconfig.tests.json`. No deben empezar por `archivos/`.
7. Confirma directamente en la rama nueva con el mensaje:
   ```text
   Añade informes del secretario y negociación de contratos
   ```
8. Crea una Pull Request de `feat/secretario-contratos-v4` hacia `main`.
9. Espera a que **Interclubs — pruebas de juego** termine en verde. Se conserva el workflow existente con **Ubuntu 24.04**, no hay que volver a crear `.github`.
10. Revisa y fusiona solo cuando las comprobaciones pasen. Después comprueba la sincronización en Lovable y su vista previa antes de publicar.

Si `main` ha recibido cambios adicionales desde el commit base, revisa las diferencias antes de sobrescribir archivos. No borres el proyecto ni uses `push --force`.

## Con Git, si prefieres terminal

Desde una copia limpia del repositorio y con el parche fuera de ella:

```bash
git switch -c feat/secretario-contratos-v4 cf087bcfcad69edd56297d5a358cfc1a6338ab95
git apply --check ../secretario-v4.patch
git apply --index ../secretario-v4.patch
npm ci
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:browser
git commit -m "Añade informes del secretario y negociación de contratos"
git push -u origin feat/secretario-contratos-v4
```

Necesitas **Node 22.12 o posterior**. No se han añadido dependencias ni cambiado los lockfiles. Se incluye `tsconfig.tests.json`: no olvides subirlo, porque el comando `typecheck` también revisa ahora las pruebas.

## Comprobación en Lovable

Antes de publicar:

1. En **Preparar alineación**, abre el informe del próximo rival sin secretario: solo habrá datos públicos.
2. En **Departamento técnico**, busca un secretario y propón un sueldo bajo. Debe responder con una contraoferta concreta.
3. Pulsa **Usar condiciones solicitadas**, revisa los campos y luego **Proponer incorporación** para presentarla.
4. Vuelve al informe del rival: ahora habrá especialidades según su nivel.
5. Durante la partida, el aviso debe seguir el estilo del juego y no mostrar las cifras internas exactas del rival.
6. En un puesto vacante del departamento, despliega **Buscar en otros clubes** para ver empleados y cláusulas.
7. En el directo, cambia **Estilo de piezas** y recarga: la elección debe conservarse.
8. En Mercado de jugadores también puedes abrir **Negociar incorporación** y recibir una contraoferta.

Los acontecimientos y el mercado cambian al terminar jornadas de liga, no por dejar pasar una semana real ni por recargar la página. En un puesto ya cubierto no se muestran incorporaciones hasta que quede vacante.

## Guardados

La copia local anterior a v4 está en:
`interclubs-manager-26-backup-before-v4`.

No borres los datos de la aplicación para actualizar. Conserva una copia antes de probar con una partida importante. Una versión vieja del código no debe abrir el guardado v4 sin restaurar antes su copia correspondiente.

La documentación completa de reglas, porcentajes, límites y archivos está en:
**`docs/SECRETARIA_CONTRATOS_V4.md`** y **`docs/PIEZAS_INTERCLUBS.md`**.
