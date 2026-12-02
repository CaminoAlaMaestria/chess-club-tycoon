# Atribución de conjuntos de piezas

## Recursos de terceros

- **Cburnett**: Colin M. L. Burnett, GPL v2 o posterior. Fuente: `lichess-org/lila/public/piece/cburnett`.
- **Mérida**: Armando Hernandez Marroquin, GPL v2 o posterior. Fuente: `lichess-org/lila/public/piece/merida`.
- **Fantasía** (`fantasy`): Maurizio Monge, MIT. Fuentes: https://github.com/maurimo/chess-art y `lichess-org/lila/public/piece/fantasy`.
- **Staunton 3D**: James Clarke, MIT. Fuente: https://github.com/clarkerubber/Staunton-Pieces, `Renders/Basic/Scaled/180`. No son las piezas `staunty` ni el conjunto Staunton de Eden Murs.
- **Chessnut**, que ya se incluía: Alexis Luengas, Apache 2.0. Sus archivos y licencia permanecen en `../chessnut/`.

Se incluyen `GPL-2.0.txt`, `MIT-Fantasy.txt` y `MIT-Staunton.txt`. Los SVG originales de Cburnett, Mérida y Fantasía se conservan sin modificar como cadenas de texto editables en los JSON correspondientes (solo cambia el contenedor JSON). Los PNG de Staunton se conservan sin modificar como datos base64, sin pérdida ni conversión de imagen. Los commits, URLs individuales y hashes SHA-256 de los archivos originales están en `SOURCES.json`.

Para recuperar un SVG: leer la clave, por ejemplo `wN`, de `cburnett.json` y escribirla en `wN.svg`. Para recuperar un PNG: decodificar el contenido posterior a `data:image/png;base64,` de la clave deseada de `staunton.json`. No se requiere un servicio externo para mostrarlos.

Verificación del catálogo de licencias de Lichess:
https://github.com/lichess-org/lila/blob/master/COPYING.md

No hay afiliación con Lichess ni con los artistas. No se han usado logos ni recursos de marca.

## Diseños originales alternativos

- **Angular**: formas geométricas originales para este proyecto; alternativa funcional al estilo solicitado Alpha, no una copia ni conversión de Alpha.
- **Costa**: formas curvas originales para este proyecto; alternativa funcional al estilo solicitado California, no una copia ni conversión de California.

Estos dos diseños están bajo MIT (`MIT-Originals.txt`); su fuente editable y generador están en `scripts/make-original-pieces.py`. Los JSON se pueden regenerar ejecutando ese script desde la raíz del proyecto. Sus siluetas son propias: no contienen trazados extraídos de los conjuntos restringidos.

## Conjuntos excluidos para este juego monetizado

- **Alpha** (Eric Bentzen): el catálogo de Lichess indica «free for personal non commercial use».
- **California** (Jerry S.): CC BY-NC-SA 4.0.

No se empaquetan sus dibujos, ni se ofrecen sus nombres como si sus originales estuvieran disponibles. Para incluirlos en una aplicación monetizada hace falta un permiso comercial del titular aplicable a ese uso.

GPL permite actividad comercial, pero exige respetar sus obligaciones de licencia, atribución y distribución de fuentes de los recursos cubiertos. Conserva estos avisos y sus fuentes al redistribuirlos. Esta entrega no cambia por sí misma la licencia de todo el código o de los demás recursos del juego, ni sustituye una revisión jurídica de la distribución final de la aplicación.
