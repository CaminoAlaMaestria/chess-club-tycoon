# Escaleras de competición — Interclubs Manager 26

Diseño de la progresión completa: de la liga provincial valenciana a la liga internacional contra los mejores clubes del mundo, con grupos y bots para completar las ligas.

---

## 1. Situación actual

- `DIVISIONS` en `engine.ts` es un array de 7 categorías, todas de ámbito valenciano (Segunda Provincial → Primera División Nacional). El campo `scope` ya existe (`Provincial` / `Autonómica` / `Nacional`) pero hoy **no se usa para nada**: solo se muestra como etiqueta en `/categorias`.
- Los rivales se generan con `makeRivals()`, que elige 8 clubes al azar de `CLUB_POOL` (60 clubes de la Comunitat Valenciana). O sea: **subes de categoría pero los rivales son siempre los mismos pueblos valencianos**, incluso en Primera División.
- Al ascender a la división 0 no pasa nada especial: sigues en Primera División con rivales de Alaquàs o Xàtiva para siempre.
- El resto de categorías (`world`) se simula igual: 8 clubes valencianos por división.
- El ascenso es: dos primeros suben, dos últimos bajan. Sin playoffs, sin fase final, sin campeón nacional.

**El problema de fondo:** no hay techo ni suelo narrativo. El juego no tiene "final", y las últimas categorías no se sienten distintas de la primera.

---

## 2. Propuesta: cinco escaleras

| # | Escalera | Ámbito | Clubes | Nivel (Elo medio) | Se accede |
|---|---|---|---|---|---|
| 1 | **Liga Valenciana** | Autonómico | 60 clubes del pool actual | 1500–2000 | inicio |
| 2 | **Campeonato de España** | Nacional | 64 clubes de toda España | 2000–2300 | ganando la Valenciana |
| 3 | **Copa de Europa de Clubes** | Europeo | 32 clubes europeos | 2300–2550 | ganando España |
| 4 | **Liga Mundial de Clubes** | Mundial | 24 clubes de todo el mundo | 2500–2750 | ganando Europa |
| 5 | **Superliga de Campeones** | Mundial | 12 campeones históricos | 2700–3000 | ganando el Mundial |

Cada escalera tiene **sus propias categorías** (3–4 divisiones), así que la escalera total pasa de 7 a **16 divisiones** sin que el jugador note un salto raro: sigue ascendiendo y descendiendo igual que ahora, solo que cada vez contra gente de más nivel y de otro sitio.

### Escalera 1 — Liga Valenciana (lo que ya tienes, con más categorías)

| Div | Nombre | Ámbito | Nivel | Premio |
|---|---|---|---|---|
| 1 | Primera División Valenciana | Autonómica | 78 | 120.000 € |
| 2 | Segona Divisió Valenciana | Autonómica | 70 | 90.000 € |
| 3 | Primera Provincial | Provincial | 62 | 60.000 € |
| 4 | Segunda Provincial | Provincial | 54 | 42.000 € |

Rivales: el `CLUB_POOL` actual, sin cambios. Es el sitio donde el jugador empieza y donde el juego se siente local: pueblitos, vecinos, la taberna, el bazar.

### Escalera 2 — Campeonato de España (nuevo)

Aquí el juego cambia de tono: ya no juegas contra Alaquàs, juegas contra clubes de Madrid, Cataluña, Andalucía, Galicia, Canarias, Baleares… Nombres en el mismo formato (`Club de Ajedrez <Ciudad>`, 3 letras de abreviatura, ciudad) para que la ficha, el calendario y las clasificaciones funcionen sin tocar nada.

| Div | Nombre | Nivel | Premio |
|---|---|---|---|
| 1 | División de Honor Nacional | 84 | 260.000 € |
| 2 | Primera División Nacional | 76 | 180.000 € |
| 3 | Segunda División Nacional | 70 | 130.000 € |

Clubes (ejemplo, 24 de los 64):

| Abrev. | Club | Ciudad / Territorio |
|---|---|---|
| MAD | Club de Ajedrez Madrid | Madrid |
| CAT | Club Escacs Barcelona | Barcelona |
| VAL | Club de Ajedrez València | València |
| SEV | Club Ajedrez Sevilla | Sevilla |
| BIL | Club Ajedrez Bilbao | Bilbao |
| ZAR | Club Ajedrez Zaragoza | Zaragoza |
| MAL | Club Ajedrez Málaga | Málaga |
| MUR | Club Ajedrez Murcia | Murcia |
| GRA | Club Ajedrez Granada | Granada |
| PAL | Club Ajedrez Las Palmas | Las Palmas |
| TEN | Club Ajedrez Tenerife | Santa Cruz |
| VIG | Club Escacs Vigo | Vigo |
| COR | Club Ajedrez Córdoba | Córdoba |
| ALI | Club Ajedrez Alicante | Alicante |
| VLL | Club Ajedrez Valladolid | Valladolid |
| OVI | Club Ajedrez Oviedo | Oviedo |
| SAN | Club Ajedrez Santander | Santander |
| PAM | Club Ajedrez Pamplona | Pamplona |
| LOG | Club Ajedrez Logroño | Logroño |
| CÁC | Club Ajedrez Cáceres | Cáceres |
| BAD | Club Ajedrez Badajoz | Badajoz |
| TOL | Club Ajedrez Toledo | Toledo |
| SAB | Club Escacs Sabadell | Sabadell |
| ALC | Club Ajedrez Alcalá | Alcalá de Henares |

> Nota importante: son **nombres genéricos de federación territorial** (`Club de Ajedrez + ciudad`), no clubes reales. El repositorio no puede tener marcas ni clubes existentes, y así además el generador puede seguir inventando los que falten.

### Escalera 3 — Copa de Europa (nuevo)

32 clubes de 16 países. Formato distinto: **fase de grupos de 4** + eliminatorias, para que no sea otra liga de 14 jornadas idéntica a las anteriores.

| Abrev. | Club | Ciudad | País |
|---|---|---|---|
| BER | Berliner Schachverein | Berlín | GER |
| MUN | München Schachclub | Múnich | GER |
| PAR | Club d'Échecs de Paris | París | FRA |
| LYO | Échecs Lyon | Lyon | FRA |
| LON | London Chess Club | Londres | ENG |
| MAN | Manchester Chess Club | Mánchester | ENG |
| AMS | Amsterdams Schaakclub | Ámsterdam | NED |
| ROM | Circolo Scacchi Roma | Roma | ITA |
| MIL | Società Scacchistica Milano | Milán | ITA |
| LIS | Clube de Xadrez Lisboa | Lisboa | POR |
| POR | Clube de Xadrez Porto | Oporto | POR |
| BRU | Échecs Bruxelles | Bruselas | BEL |
| VIE | Schachclub Wien | Viena | AUT |
| ZUR | Schachklub Zürich | Zúrich | SUI |
| STO | Stockholms Schacksällskap | Estocolmo | SWE |
| OSL | Oslo Sjakklubb | Oslo | NOR |
| COP | Københavns Skakklub | Copenhague | DEN |
| HEL | Helsingin Shakkiklubi | Helsinki | FIN |
| WAR | Warszawski Klub Szachowy | Varsovia | POL |
| PRA | Pražský šachový klub | Praga | CZE |
| BUD | Budapesti Sakk Klub | Budapest | HUN |
| BUC | Clubul de Șah București | Bucarest | ROU |
| BEL | Šahovski klub Beograd | Belgrado | SRB |
| ZAG | Šahovski klub Zagreb | Zagreb | CRO |
| ATE | Σκακιστικός Όμιλος Αθηνών | Atenas | GRE |
| IST | İstanbul Satranç Kulübü | Estambul | TUR |
| DUB | Dublin Chess Club | Dublín | IRL |
| GLA | Glasgow Chess Club | Glasgow | SCO |

### Escalera 4 — Liga Mundial (nuevo)

24 clubes de América, Asia, África y Oceanía. Aquí sí se siente "el mejor club del mundo".

| Abrev. | Club | Ciudad | País |
|---|---|---|---|
| NYC | New York Chess Club | Nueva York | USA |
| SFO | San Francisco Chess Club | San Francisco | USA |
| CHI | Chicago Chess Club | Chicago | USA |
| TOR | Toronto Chess Club | Toronto | CAN |
| MEX | Club de Ajedrez Ciudad de México | CDMX | MEX |
| HAV | Club de Ajedrez La Habana | La Habana | CUB |
| BOG | Club de Ajedrez Bogotá | Bogotá | COL |
| LIM | Club de Ajedrez Lima | Lima | PER |
| SCL | Club de Ajedrez Santiago | Santiago | CHI |
| BUE | Club de Ajedrez Buenos Aires | Buenos Aires | ARG |
| SAO | Clube de Xadrez São Paulo | São Paulo | BRA |
| TOK | 東京チェスクラブ | Tokio | JPN |
| OSA | 大阪チェスクラブ | Osaka | JPN |
| SEO | 서울 체스 클럽 | Seúl | KOR |
| BEI | 北京国际象棋俱乐部 | Pekín | CHN |
| SHA | 上海国际象棋俱乐部 | Shanghái | CHN |
| DEL | Delhi Chess Club | Delhi | IND |
| MUM | Mumbai Chess Club | Bombay | IND |
| DXB | Dubai Chess Club | Dubái | UAE |
| TEL | Tel Aviv Chess Club | Tel Aviv | ISR |
| CAI | Cairo Chess Club | El Cairo | EGY |
| JNB | Johannesburg Chess Club | Johannesburgo | RSA |
| SYD | Sydney Chess Club | Sídney | AUS |
| AKL | Auckland Chess Club | Auckland | NZL |

### Escalera 5 — Superliga de Campeones (el "final" del juego)

12 clubes ficticios con nombre histórico/mitológico, nivel 2700–3000, solo accesible si ganas la Liga Mundial. Aquí el jugador ya no es un manager que asciende: es una leyenda. Una sola división, 22 jornadas, y el trofeo se queda en la vitrina para siempre.

Nombres al estilo: *Círculo de Caïssa*, *Club Philidor*, *Academia Morphy*, *Orden de Ruy López*, *Sociedad Greco*, *Círculo Steinitz*, *Escuela Capablanca*, *Taller Alekhine*, *Dojo Botvinnik*, *Federación Fischer*, *Círculo Kaspárov*, *Escuela Carlsen*.

---

## 3. Cómo se implementa sin romper lo existente

### 3.1 Cambio de modelo (pequeño pero clave)

`division` deja de ser un índice global y pasa a ser un par `(tier, tierDivision)`:

```ts
export type Tier = "valenciana" | "espana" | "europa" | "mundial" | "campeones";

export type TierDef = {
  id: Tier;
  name: string;
  scope: "Autonómica" | "Nacional" | "Europea" | "Mundial";
  divisions: Array<{ name: string; level: number; prize: number }>;
  pool: [string, string, string][];   // [club, abreviatura, ciudad]
  format: "liga" | "grupos-eliminatorias";
};

export type GameState = {
  ...
  tier: Tier;          // nuevo
  division: number;    // ahora índice DENTRO del tier (0..n)
};
```

`DIVISIONS` se sustituye por `TIERS: TierDef[]` y se mantienen helpers para no tocar las 20 vistas:

```ts
export const tierOf = (s: GameState) => TIERS.find(t => t.id === s.tier)!;
export const currentDivision = (s: GameState) => tierOf(s).divisions[s.division]!;
export const divisionName = (s: GameState) => currentDivision(s).name;   // misma firma de uso
```

**Migración**: en `store.tsx`, si la partida guardada no tiene `tier`, se deduce del `division` antiguo:

```ts
if (!loaded.tier) {
  loaded.tier = "valenciana";
  // el antiguo 0 era "Primera División" valenciana
}
```

Los ascensos/descensos siguen igual dentro del tier; al ganar la última división de un tier se dispara el **ascenso de escalera**:

```
ganar Campeonato de España (div 0)  →  tier = "europa",  division = última
ganar Copa de Europa (div 0)        →  tier = "mundial", division = última
ganar Liga Mundial (div 0)          →  tier = "campeones"
descender de la última división de un tier  →  se queda ahí (no se retrocede de escalera)
```

Esto es importante para no castigar: **nunca se baja de escalera**, solo de categoría dentro de ella. Si ganas la Valenciana y subes a España, no vuelves a la provincial aunque quedes último.

### 3.2 Grupos y bots (lo que pedías para "completar ligas")

Con 8 equipos por liga el calendario son 14 jornadas y siempre los mismos 7 rivales. La propuesta: **ligas de 8 con relleno de bots y ascenso por fases**.

- **Plantilla de la división**: los clubes "fijos" del tier (los que ya existen) + tantos **clubes bot** como hagan falta hasta 8. Los bots se generan con `makeBotClub(tier, division, seed)`: nombre del pool, nivel ajustado a la división, plantilla aleatoria y **sin historia** (no tienen vitrina, no ascienden, no descienden: rellenan).
- Cada temporada se sortean 2–3 bots nuevos y se retiran otros, para que la liga cambie.
- Los bots son reconocibles (marcados con un icono 🤖 en la clasificación y un tono distinto) para que sepas a quién estás ganando.

Esto resuelve tres cosas a la vez: ligas siempre completas aunque haya pocos clubes definidos, sensación de liga viva y un colchón de dificultad ajustable.

### 3.3 Formato de las escaleras altas

Para que Europa y Mundial no sean "otra liga de 14 jornadas":

**Copa de Europa** — dos fases:
1. **Fase de grupos**: 8 grupos de 4 → 3 jornadas a ida y vuelta (6 partidas).
2. **Eliminatorias**: octavos, cuartos, semis y final, a doble partido, con desempate por tableros ganados.

**Liga Mundial** — liga regular de 12 equipos (22 jornadas) + **playoff final four** entre los 4 primeros.

**Superliga de Campeones** — liga de 12 a doble vuelta, sin playoff: el que gana, gana.

Los formatos nuevos necesitan dos campos más en `GameState`:

```ts
type Competition = {
  kind: "liga" | "grupos" | "eliminatoria";
  group?: number;
  leg?: 1 | 2;
  bracket?: { round: string; homeId: string; awayId: string }[];
};
```

Y `playRound()` gana un `simulateCupRound()` hermano que reutiliza `simulateBoard`. El motor ya está separado, así que esto no toca la interfaz de liga.

### 3.4 Nombres "en formato parecido"

Todos los clubes de todas las escaleras comparten la misma tupla `[nombre, abreviatura de 3 letras, ciudad]`, que es exactamente lo que ya consume `Team`. Consecuencias:

- El calendario, la clasificación, la ficha del rival y la prensa funcionan sin cambios.
- Se pueden añadir clubes sin tocar código: es solo una entrada más en el array del tier.
- Los no-latinos (japonés, chino, coreano, griego, cirílico) necesitan que la abreviatura de 3 letras sea siempre ASCII para que la tabla no se descuadre. La ciudad sí puede ir en su alfabeto.

---

## 4. Datos concretos para empezar

Para no meter 150 clubes de golpe, propongo un primer paso de contenido:

1. **Ahora**: crear `src/game/clubs.ts` con `CLUB_POOL` (valenciano, se mueve desde `engine.ts`) + `CLUB_POOL_ESPANA` (24 clubes) + los tipos `TierDef`.
2. **Después**: añadir Europa (28) y Mundial (24), y la Superliga (12 ficticios).
3. **Después**: cambiar `DIVISIONS` por `TIERS` y adaptar `makeRivals`, `makeWorld`, `startNewSeason`, `/categorias` y `/ligas`.
4. **Al final**: formatos de grupos y eliminatorias, con bots.

Cada paso deja el juego jugable, y los pasos 1–2 son solo datos: cero riesgo.

---

## 5. Riesgos y detalles a vigilar

- **Nivel vs. Elo actual**: hoy el nivel máximo de división es 84 y el Elo tope del juego es 3000 (`computeElo`). Con `level` hasta 96 en la Superliga hace falta revisar `makePlayer` para que no se generen jugadores por encima de su PM. Hay que subir el rango de `level` de forma progresiva, no de golpe.
- **Premios vs. economía**: el premio de la división 0 vale 260.000 €. Si la Superliga paga 1.500.000 €, la economía se desmadra. Propongo escalar premios y salarios a la vez, y subir los costes de instalaciones y técnicos en las escaleras altas (que ya tienen `minComfort`).
- **`makeWorld`**: hoy simula "las demás categorías" del tier del jugador. Con tiers, debe simular el tier actual y los superiores solo como histórico (no hace falta simular 5 escaleras × 16 divisiones: rendimiento).
- **Guardado**: `localStorage` con 5 escaleras de clubes es mucha más memoria. Conviene guardar solo los clubes con los que has jugado y regenerar el resto por semilla (esto encaja con el arreglo de PRNG del informe).
- **Nombres reales**: mantener el criterio de nombres genéricos (`Club de Ajedrez + ciudad`). Evita problemas de marca y permite que el generador siga rellenando huecos.

---

## 6. Estado real de la implementación (actualizado)

### Hecho y verificado

| Pieza | Dónde | Estado |
|---|---|---|
| Catálogo de 160 clubes en 5 escaleras | `src/game/clubs.ts` | ✅ |
| `TIERS` con 15 categorías y `tier` en el estado | `engine.ts` / `types.ts` | ✅ |
| Ascenso de escalera al ganar la última categoría | `startNewSeason` | ✅ probado: valenciana → España |
| Migración de partidas antiguas (sin `tier`) | `store.tsx` | ✅ |
| Pantallas con escalera y categoría correctas | `/categorias`, cabecera, `/ligas` | ✅ |
| Clubes bot para completar ligas | `makeBotClub` + `makeRivals` | ✅ marcados 🤖 |
| Liga española de 10 equipos (18 jornadas) | `TIER_LIGA_SIZE` | ✅ |
| Regla de filiales por debajo del primer equipo | `ladderSlots` / ascenso de filiales | ✅ probado |
| Liga de cantera **paralela** con 4 divisiones propias | `YOUTH_DIVISIONS` / `makeYouthRivals` | ✅ probado: Promoción → Preferente Juvenil |
| Palmarés de cantera por temporada | `youthPalmares` + `/liga-cantera` | ✅ |
| Técnicos con peso real en entrenamiento, forma y moral | `staff.ts` + `playRound` | ✅ medido con simulación |
| Liga propia de cada filial (7 rivales + calendario + actas) | `filialTeamsOf` / `simularJornadaFilial` | ✅ probado: 8 equipos, 5 jornadas |
| Mundo completo: las 15 categorías simuladas | `makeWorld` | ✅ 14 ligas + la tuya |
| Escaparate de minijuegos | `/minijuegos` + `minigames.ts` | ✅ |

### Regla de filiales implementada

Los filiales viven en una **escalera global** (lista plana de las 15 categorías, de la Superliga a Segunda Provincial). La regla es:

- **B** siempre una categoría por debajo del primer equipo.
- **C** una por debajo de B, **D** una por debajo de C.
- Si el primer equipo asciende de escalera, los filiales que se quedarían igual **se recolocan por debajo** automáticamente.
- Nunca comparten categoría y nunca están por encima.

Ejemplo real del test: primer equipo campeón de la liga valenciana y ascendido a Tercera Nacional → la B se recoloca en Primera División Valenciana, la C en División de Honor y la D en Primera Autonómica, con aviso en las noticias.

### Cantera paralela

La cantera compite en su **propia escalera de 4 divisiones**:

| # | División |
|---|---|
| 0 | Liga de Honor Juvenil |
| 1 | Liga Autonómica Juvenil |
| 2 | Liga Preferente Juvenil |
| 3 | Promoción (4 tableros) — punto de partida |

- Ocho academias por liga (`y0` = tu cantera + 7 rivales generados con `makeYouthRivals`).
- Sube la cantera que acaba **1ª o 2ª**; baja la que acaba **7ª o 8ª**. No depende en nada de la categoría del primer equipo.
- Cada temporada deja una línea en `youthPalmares`, visible al pie de `/liga-cantera`.
- Ajuste de balance del 23/11: el acierto base de la cantera bajó de 0,80 a 0,58 para que un buen entrenador juvenil se note de verdad.

### Peso de los técnicos (medido)

Simulación de 14 temporadas parciales (12 jornadas), entrenando todos los jugadores en finales:

| Cuerpo técnico | Elo primer equipo | Finales primer equipo | Elo cantera |
|---|---|---|---|
| Sin técnicos | +3,5 | +2,9 | +13,1 |
| Técnico calidad 45 | +4,4 | +3,6 | +18,5 |
| Técnico calidad 70 | +5,8 | +4,7 | +22,4 |
| Técnico calidad 93 | +5,0 | +4,1 | +24,6 |

Forma media por jornada: **−9 sin técnicos** frente a **+32…+36 con técnicos**. Moral: **−25** frente a **+12…+28**.
El primer equipo tiene poco margen de mejora (los jugadores senior están cerca de su tope), así que la diferencia se ve sobre todo en cantera, forma y moral. El entrenador también aumenta el tamaño del salto (+2 a +4 puntos por mejora), no solo la probabilidad.

### Filiales con liga propia

Cada filial (B, C, D) tiene **su propia liga de 8 equipos**, como la cantera:

- 7 rivales generados con su nivel sacado de la categoría del filial en la escalera global (sin repetir clubes con el primer equipo, la cantera ni los otros filiales).
- Calendario completo (56 jornadas de liga = 14 jornadas × 4 enfrentamientos) y **acta por tablero**.
- Alineación automática: entran los que tocan por ranking (del mínimo de su letra hacia abajo, sin los citados con el primer equipo) más la **plantilla propia del filial** (`squad`), 5 chavales al nivel de su categoría, para que no se quede con tableros vacíos.
- Los puntos de sus rivales salen de los resultados reales, no de un sorteo.
- Pantalla nueva: `/liga-filiales`, con clasificación, jornada y acta de cada filial.

El ascenso de cada filial lo decide ahora su posición real en esa liga (1º-2º sube, 7º-8º baja), siempre respetando la regla de no coincidir con el primer equipo.

### Minijuegos: espacio propio en la app

`/minijuegos` es el escaparate de los seis arcades de pieza y de los extras del club. Accesible desde la cabecera (botón **Minijuegos**), el Pabellón de Torneos, el interior del pabellón, la mesa de la plaza y Entrenamiento.

| Minijuego | Pieza / tema | Rasgo que sube |
|---|---|---|
| Peón Arcade | Peón | Peones, Táctica |
| Knight Rush | Caballo | Caballos, Cálculo |
| Alfil Rompeplatos | Alfil | Alfiles, Posicional |
| Rook Rush | Torre | Torres, Táctica |
| Dama Rush | Dama | Dama, Táctica |
| Cromos de Ajedrez | Perfil completo | Táctica, Aperturas, Medio juego, Posicional, Finales |
| La Mesa de la Plaza | Problemista (interno) | Patrocinio en metálico + racha |

- Cada ficha trae **icono y capturas reales de Google Play** (descargadas a `src/assets/minigames/`, 20 imágenes, 720 KB: no depende de servidores externos), descripción corta, los rasgos que entrena y el premio.
- Dos botones de entrada por arcade: **Instalar desde Google Play** y **Jugar en el navegador** (las versión web de cada mini app).
- El circuito es minijuego → **código QR** → `/recompensas` → mejora individual o grupal (cantera / plantilla), con factor de edad (cantera 100 %, jóvenes 75 %, adultos 50 %, veteranos 25 %).
- Cada ficha tiene **«Código de prueba»**: copia un QR de ejemplo al portapapeles y se puede canjear al momento desde `/recompensas`, sin salir del juego. Probado: `DEMO_TORRE` → «Torres: Clara Bermejo +9».
- Para cambiar URLs, nombres o añadir arcades: `src/game/minigames.ts` (un objeto por minijuego).

### Sala de trofeos (mapa RPG)

Primer trozo del mapa RPG: **la sala de trofeos tiene ya su edificio y su pantalla**.

- Edificio propio en el mapa (`src/assets/town/edificio-trofeos.png`, recortado con alfa), puerta clicable y entrada en el minimapa.
- Pantalla `/trofeos`: contadores por tipo (ligas, ascensos, cantera, filiales, club), **vitrina con huecos** de 6 en 6 y filtro por tipo.
- **Palmarés completo**: tabla temporada a temporada del primer equipo (categoría, puesto, puntos, qué pasó), histórico de la cantera y resumen de los filiales.
- Nuevo tipo de trofeo `filial`: se gana al ser campeón de la liga de un filial.
- Enlazada desde la Sede (mapa e interior) y desde la vitrina de la Sala de juego.

### Pendiente

- **Formatos de copa** (grupos + eliminatorias) para Europa y Mundial: hoy son ligas normales.
- **Simulación del mundo**: ya cubre las 15 categorías, pero sin grupos ni fases de copa en Europa/Mundial.
- **Ojeador/secretario**: `scoutQuality` ya existe pero todavía no se muestra en la previa del rival.
- **Mapa RPG**: siguiente paso tras la sala de trofeos → más instalaciones con escena propia (gimnasio, biblioteca, salón de actos) y el mapa más grande.
- **Minijuegos**: el escaparate está completo; falta que los arcades emitan códigos con `fuerza` variable según el nivel superado (hoy el QR es fijo por app).
- **Filiales**: solo se alinean a mano; falta simulación propia de la liga de cada filial.
- **Rotación de bots entre temporadas**: ya cambian al cambiar el año, pero no hay un "mercado" de clubes que suba y baje.
- **Premios de las escaleras altas**: definidos, sin probar el equilibrio económico.

---

*Documento de diseño y seguimiento.*
