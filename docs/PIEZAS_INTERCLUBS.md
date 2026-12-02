# Selector de piezas de Interclubs

Incluido en el paquete acumulativo v4, sobre el commit público `cf087bcfcad69edd56297d5a358cfc1a6338ab95`.

## Uso

En el directo del encuentro, elige **Estilo de piezas**. La selección se aplica a los cuatro tableros y al tablero ampliado sin cambiar la posición, el plan, el resultado, la velocidad ni las decisiones. Se puede cambiar con el encuentro pausado o en marcha.

Se guarda por dispositivo/navegador en `interclubs-manager-26-piece-theme`, separada del guardado de la partida. No se envía al servidor ni se incluye en las copias de la partida. La elección inicial es Chessnut; las preferencias inválidas o un almacenamiento bloqueado vuelven a ese valor sin bloquear el juego. Si se puede aplicar el estilo pero no guardar la preferencia, se muestra un aviso.

El selector afecta al directo de Interclubs. No sustituye los tableros independientes de minijuegos, ejercicios o pretemporada. No requiere una partida nueva ni una migración adicional: el guardado sigue siendo v4.

## Siete estilos

| Nombre en el selector | Artista / origen | Licencia |
|---|---|---|
| Chessnut | Alexis Luengas; conjunto que ya estaba disponible | Apache 2.0 |
| Cburnett | Colin M. L. Burnett | GPL v2 o posterior |
| Mérida | Armando Hernandez Marroquin | GPL v2 o posterior |
| Staunton 3D | James Clarke / clarkerubber, renders Basic de 180 px | MIT |
| Fantasía | Maurizio Monge | MIT |
| Angular · alternativa a Alpha | Dibujo procedimental original para Interclubs Manager 26 | MIT |
| Costa · alternativa a California | Dibujo procedimental original para Interclubs Manager 26 | MIT |

### Alpha y California originales no se incluyen

El usuario confirmó que el juego tiene o tendrá monetización. El catálogo de Lichess identifica Alpha como «free for personal non commercial use» y California como CC BY-NC-SA 4.0. Por eso **no se han copiado sus dibujos**, ni se han presentado los originales como disponibles. Para añadir esos originales hace falta permiso comercial de sus titulares.

Angular y Costa son ilustraciones independientes, no trazados, conversiones o recoloreados de Alpha/California. Su nombre en el selector explica que son alternativas. El generador SVG original está en `scripts/make-original-pieces.py`.

Staunton 3D usa específicamente los renders de James Clarke bajo MIT. No se ha confundido con `staunty` ni con el conjunto Staunton de Eden Murs, cuyos permisos son distintos.

### Atribuciones y fuentes

- Catálogo: https://github.com/lichess-org/lila/blob/master/COPYING.md
- Staunton: https://github.com/clarkerubber/Staunton-Pieces
- Fantasía: https://github.com/maurimo/chess-art
- Registro exacto de los commits, URLs y hashes de los 48 dibujos importados: `src/assets/pieces/sets/SOURCES.json`.
- Textos completos de licencia y avisos: `src/assets/pieces/sets/NOTICE.md`, `GPL-2.0.txt`, `MIT-Fantasy.txt`, `MIT-Staunton.txt`, `MIT-Originals.txt`; Chessnut mantiene su carpeta y licencia anteriores.

GPL no prohíbe cobrar o mostrar anuncios, pero se deben respetar sus condiciones de distribución, atribución y disponibilidad de fuentes de los recursos cubiertos. Conserva los archivos y avisos, y revisa las condiciones de distribución final de la app. Estos avisos no pretenden cambiar la licencia de todos los demás recursos o código del juego ni certificar jurídicamente la publicación comercial completa.

## Empaquetado sin peticiones externas

Cada conjunto nuevo se incluye en un JSON local con sus doce piezas:

- Los SVG importados se conservan como texto editable **sin modificar sus bytes**, solo contenidos en un objeto JSON. Para recuperar, por ejemplo, el caballo blanco, se escribe la cadena `wN` en un archivo `wN.svg`.
- Los PNG de Staunton se conservan **sin pérdida y sin editar**, codificados en base64. Para recuperar uno se decodifica la parte posterior a `data:image/png;base64,`.
- Angular y Costa están en SVG editables y pueden regenerarse con el script Python incluido.

No hay fuentes de iconos, CDN ni descargas desde Lichess durante la partida. Los datos se integran en el módulo JavaScript de la app y se almacenan con ese módulo en la caché PWA. El paquete acumulativo queda por debajo de 100 archivos cambiados, para poder subirlo en un único lote desde la web de GitHub.

## Pruebas

Se añaden cinco pruebas de lógica para catálogo/preferencias, almacenamiento bloqueado, doce imágenes válidas por conjunto, ausencia de scripts/recursos remotos e integridad de los archivos/licencias importados. El recorrido de Chromium cambia sucesivamente los siete estilos, comprueba que todas las imágenes cargan en los cuatro tableros, que la partida no cambia y que la elección se conserva al recargar en móvil.

Verificación acumulativa: **49 pruebas de lógica y 11 recorridos Chromium superados**, TypeScript de juego/pruebas correcto y compilación de producción correcta. El service worker precarga 45 recursos, aproximadamente 2.02 MiB, incluidos los módulos con las piezas.
