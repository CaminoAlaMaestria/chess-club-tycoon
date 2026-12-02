"""Original procedural SVG artwork for Interclubs Manager 26. MIT; not a derivative of Alpha or California.
Run from project root: python scripts/make-original-pieces.py
"""
import json
from pathlib import Path

ROOT = Path('src/assets/pieces/sets')
ROOT.mkdir(parents=True, exist_ok=True)

ANGULAR = {
    'P': '<path d="M31 13h10l7 8v10l-8 8 9 26H23l9-26-8-8V21z"/>',
    'N': '<path d="M19 64l4-19 17-11-13 1-8 7-8-10L29 15l5-8 7 10 13 13-3 34z"/><path d="M30 24h4" fill="none"/>',
    'B': '<path d="M36 9l14 20-10 13 9 22H23l9-22-10-13z"/><path d="M37 19l7 11" fill="none"/>',
    'R': '<path d="M18 12h9v10h6V12h7v10h6V12h9v21l-8 7 4 24H22l4-24-8-7z"/>',
    'Q': '<path d="M15 20l14 12 7-22 8 22 14-12-9 29 3 15H21l3-15z"/><path d="M25 47h23" fill="none"/>',
    'K': '<path d="M32 8h8v9h10v8H40v10l10 10-4 19H26l-4-19 10-10V25H22v-8h10z"/>',
}
COAST = {
    'P': '<circle cx="36" cy="22" r="10"/><path d="M32 34h8c-2 11 0 20 9 29H23c9-9 11-18 9-29z"/>',
    'N': '<path d="M21 62c1-12 6-22 18-28l-9-2-11 6-5-8 17-15 1-7 9 6c18 4 18 32 11 48z"/><path d="M29 23h3M45 29c7 11 4 20-1 27" fill="none"/>',
    'B': '<circle cx="36" cy="10" r="3"/><path d="M36 15c-19 14-18 23-5 29l-9 19h28l-9-19c13-6 14-15-5-29z"/><path d="M36 22l7 12" fill="none"/>',
    'R': '<path d="M18 15h9v9h6V15h7v9h6V15h9v19H44c-1 13 1 21 7 29H22c6-8 8-16 7-29H18z"/><path d="M26 39h20" fill="none"/>',
    'Q': '<circle cx="15" cy="20" r="3"/><circle cx="36" cy="12" r="3"/><circle cx="57" cy="20" r="3"/><path d="M17 26l12 10 7-16 8 16 11-10-8 26 5 11H21l5-11z"/><path d="M27 48h19" fill="none"/>',
    'K': '<path d="M33 8h6v9h8v6h-8v12c16 0 16 14 5 20l6 8H22l6-8c-11-6-11-20 5-20V23h-8v-6h8z"/>',
}
for theme, shapes in [('angular', ANGULAR), ('costa', COAST)]:
    pieces = {}
    for color in 'wb':
        fill = ('#f8f1dc' if color == 'w' else '#263c43') if theme == 'angular' else ('#fff1cc' if color == 'w' else '#673f2d')
        stroke = '#17272d' if color == 'w' else '#f4dfad'
        for kind, body in shapes.items():
            pieces[color+kind] = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 80"><g fill="{fill}" stroke="{stroke}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">{body}<path d="M22 64h28l6 8H16z"/></g></svg>'
    (ROOT/(theme+'.json')).write_text(json.dumps(pieces, indent=2)+'\n')
