/**
 * Clubes del juego, escalera por escalera.
 *
 * Todo club es una tupla `[nombre, abreviatura, ciudad]`:
 *   - La abreviatura es SIEMPRE de 3 letras ASCII, porque se usa en las
 *     clasificaciones y en el calendario (las columnas se descuadran si no).
 *   - La ciudad puede ir en cualquier alfabeto.
 *   - Los nombres son genéricos ("Club de Ajedrez + ciudad"), no clubes reales:
 *     así no hay problemas de marca y el generador puede seguir inventando.
 *
 * Este módulo es solo datos: no importa nada del motor ni de React.
 */

/** Versión del catálogo. Súbela al cambiar nombres o añadir clubes. */
export const CLUBS_VERSION = 1;

export type ClubEntry = [name: string, short: string, city: string];

/** Liga Valenciana — clubes inspirados en equipos de la Comunitat Valenciana. */
export const CLUB_POOL_VALENCIANA: ClubEntry[] = [
  ["Club Escacs Alaquàs", "ALQ", "Alaquàs"],
  ["Escacs Aldaia", "ALD", "Aldaia"],
  ["Ajedrez Alzira", "ALZ", "Alzira"],
  ["Andreu Paterna", "AND", "Paterna"],
  ["Ateneu Marítim", "ATM", "València"],
  ["Alfil Castellonense", "AFC", "Castelló"],
  ["Escacs Benetússer", "BEN", "Benetússer"],
  ["Club Ajedrez Benifaió", "BNF", "Benifaió"],
  ["Escacs Burjassot", "BUR", "Burjassot"],
  ["Capablanca Cullera", "CAP", "Cullera"],
  ["Escacs Carcaixent", "CAR", "Carcaixent"],
  ["Camp de Morvedre", "CMV", "Sagunt"],
  ["Chaturanga Xàtiva", "CHT", "Xàtiva"],
  ["Escacs Cheste", "CHE", "Cheste"],
  ["Círculo Mercantil", "CIM", "València"],
  ["Ciutat Vella", "CIV", "València"],
  ["Escacs Albal", "ALB", "Albal"],
  ["Escacs Massanassa", "MAS", "Massanassa"],
  ["Almussafes 64", "ALM", "Almussafes"],
  ["Dama Roja", "DRO", "València"],
  ["Dama Negra", "DNE", "Alacant"],
  ["El Drac Negre", "DRN", "Gandia"],
  ["Enric Valor", "ENV", "Alacant"],
  ["Escacs Algemesí", "ALG", "Algemesí"],
  ["Escacs l'Olleria", "OLL", "l'Olleria"],
  ["Ajedrez Novelda", "NOV", "Novelda"],
  ["Ribera Baixa", "RBX", "Sueca"],
  ["Escola d'Escacs Castelló", "ECS", "Castelló"],
  ["EVA Manises", "EVA", "Manises"],
  ["Foment Gandia", "FGA", "Gandia"],
  ["Gambit Benimaclet", "GBM", "València"],
  ["Escacs Ibi", "IBI", "Ibi"],
  ["Jaque Mate Elx", "JME", "Elx"],
  ["Escacs Alberic", "ABR", "Alberic"],
  ["La Vila Joiosa", "LVJ", "La Vila"],
  ["Escacs Meliana", "MEL", "Meliana"],
  ["Escacs Mislata", "MIS", "Mislata"],
  ["Escacs Moncada", "MON", "Moncada"],
  ["Monteolivete", "MOL", "València"],
  ["Escacs Oliva", "OLI", "Oliva"],
  ["Primitiva Xàtiva", "PXA", "Xàtiva"],
  ["Rafa Bayarri", "RBY", "València"],
  ["Escacs Sueca", "SUE", "Sueca"],
  ["Tabiya Alcoi", "TAB", "Alcoi"],
  ["Tauler Santapoler", "TSP", "Santa Pola"],
  ["Escacs Utiel", "UTI", "Utiel"],
  ["Vila-real 64", "VLR", "Vila-real"],
  ["Escacs Villena", "VIL", "Villena"],
  ["Voltors Xàbia", "VOX", "Xàbia"],
  ["Zugzwang Silla", "ZUG", "Silla"],
  ["Salt del Cavall", "SDC", "Alacant"],
  ["Jove Puçol", "JPU", "Puçol"],
  ["Ruy López d'Elda", "RLE", "Elda"],
  ["Escacs Borriana", "BOR", "Borriana"],
  ["Talaia Altea", "TAL", "Altea"],
  ["Camp de Túria", "CTU", "Llíria"],
  ["Fast Carlet", "FCA", "Carlet"],
  ["Arturo Pomar", "APO", "Alacant"],
  ["El Campello Escacs", "CAM", "El Campello"],
  ["Escacs Riba-roja", "RIB", "Riba-roja"],
];

/** Campeonato de España — clubes de todas las federaciones territoriales. */
export const CLUB_POOL_ESPANA: ClubEntry[] = [
  ["Club de Ajedrez Madrid", "MAD", "Madrid"],
  ["Club Escacs Barcelona", "CAT", "Barcelona"],
  ["Club de Ajedrez València", "VAL", "València"],
  ["Club Ajedrez Sevilla", "SEV", "Sevilla"],
  ["Club Ajedrez Bilbao", "BIL", "Bilbao"],
  ["Club Ajedrez Zaragoza", "ZAR", "Zaragoza"],
  ["Club Ajedrez Málaga", "MAL", "Málaga"],
  ["Club Ajedrez Murcia", "MUR", "Murcia"],
  ["Club Ajedrez Granada", "GRA", "Granada"],
  ["Club Ajedrez Las Palmas", "PAL", "Las Palmas"],
  ["Club Ajedrez Tenerife", "TEN", "Santa Cruz"],
  ["Club Escacs Vigo", "VIG", "Vigo"],
  ["Club Ajedrez Córdoba", "COR", "Córdoba"],
  ["Club Ajedrez Alicante", "ALI", "Alacant"],
  ["Club Ajedrez Valladolid", "VLL", "Valladolid"],
  ["Club Ajedrez Oviedo", "OVI", "Oviedo"],
  ["Club Ajedrez Santander", "SAN", "Santander"],
  ["Club Ajedrez Pamplona", "PAM", "Pamplona"],
  ["Club Ajedrez Logroño", "LOG", "Logroño"],
  ["Club Ajedrez Cáceres", "CAC", "Cáceres"],
  ["Club Ajedrez Badajoz", "BAD", "Badajoz"],
  ["Club Ajedrez Toledo", "TOL", "Toledo"],
  ["Club Escacs Sabadell", "SAB", "Sabadell"],
  ["Club Ajedrez Alcalá", "ALC", "Alcalá de Henares"],
  ["Club Ajedrez Salamanca", "SAL", "Salamanca"],
  ["Club Ajedrez León", "LEO", "León"],
  ["Club Ajedrez Gijón", "GIJ", "Gijón"],
  ["Club Ajedrez A Coruña", "LAC", "A Coruña"],
  ["Club Ajedrez Vitoria", "VIT", "Vitoria"],
  ["Club Ajedrez Albacete", "ABT", "Albacete"],
  ["Club Ajedrez Castellón", "CST", "Castelló"],
  ["Club Ajedrez Cartagena", "CTA", "Cartagena"],
];

/** Copa de Europa — 32 clubes de 16 países. */
export const CLUB_POOL_EUROPA: ClubEntry[] = [
  ["Berliner Schachverein", "BER", "Berlín"],
  ["München Schachclub", "MUN", "Múnich"],
  ["Hamburger Schachklub", "HAM", "Hamburgo"],
  ["Club d'Échecs de Paris", "PAR", "París"],
  ["Échecs Lyon", "LYO", "Lyon"],
  ["London Chess Club", "LON", "Londres"],
  ["Manchester Chess Club", "MAN", "Mánchester"],
  ["Amsterdams Schaakclub", "AMS", "Ámsterdam"],
  ["Rotterdams Schaakgenootschap", "ROT", "Róterdam"],
  ["Circolo Scacchi Roma", "ROM", "Roma"],
  ["Società Scacchistica Milano", "MIL", "Milán"],
  ["Clube de Xadrez Lisboa", "LIS", "Lisboa"],
  ["Clube de Xadrez Porto", "POR", "Oporto"],
  ["Échecs Bruxelles", "BRU", "Bruselas"],
  ["Schachclub Wien", "VIE", "Viena"],
  ["Schachklub Zürich", "ZUR", "Zúrich"],
  ["Stockholms Schacksällskap", "STO", "Estocolmo"],
  ["Oslo Sjakklubb", "OSL", "Oslo"],
  ["Københavns Skakklub", "COP", "Copenhague"],
  ["Helsingin Shakkiklubi", "HEL", "Helsinki"],
  ["Warszawski Klub Szachowy", "WAR", "Varsovia"],
  ["Pražský šachový klub", "PRA", "Praga"],
  ["Budapesti Sakk Klub", "BUD", "Budapest"],
  ["Clubul de Șah București", "BUC", "Bucarest"],
  ["Šahovski klub Beograd", "BEL", "Belgrado"],
  ["Šahovski klub Zagreb", "ZAG", "Zagreb"],
  ["Σκακιστικός Όμιλος Αθηνών", "ATE", "Atenas"],
  ["İstanbul Satranç Kulübü", "IST", "Estambul"],
  ["Dublin Chess Club", "DUB", "Dublín"],
  ["Glasgow Chess Club", "GLA", "Glasgow"],
  ["Edinburgh Chess Club", "EDI", "Edimburgo"],
  ["Sjakklúbbur Reykjavíkur", "REY", "Reikiavik"],
];

/** Liga Mundial — 24 clubes de América, Asia, África y Oceanía. */
export const CLUB_POOL_MUNDIAL: ClubEntry[] = [
  ["New York Chess Club", "NYC", "Nueva York"],
  ["San Francisco Chess Club", "SFO", "San Francisco"],
  ["Chicago Chess Club", "CHI", "Chicago"],
  ["Toronto Chess Club", "TOR", "Toronto"],
  ["Club de Ajedrez Ciudad de México", "MEX", "Ciudad de México"],
  ["Club de Ajedrez La Habana", "CUB", "La Habana"],
  ["Club de Ajedrez Bogotá", "BOG", "Bogotá"],
  ["Club de Ajedrez Lima", "LIM", "Lima"],
  ["Club de Ajedrez Santiago", "SCL", "Santiago"],
  ["Club de Ajedrez Buenos Aires", "BUE", "Buenos Aires"],
  ["Clube de Xadrez São Paulo", "SAO", "São Paulo"],
  ["東京チェスクラブ", "TOK", "Tokio"],
  ["大阪チェスクラブ", "OSA", "Osaka"],
  ["서울 체스 클럽", "SEO", "Seúl"],
  ["北京国际象棋俱乐部", "BEI", "Pekín"],
  ["上海国际象棋俱乐部", "SHA", "Shanghái"],
  ["Delhi Chess Club", "DEL", "Delhi"],
  ["Mumbai Chess Club", "MUM", "Bombay"],
  ["Dubai Chess Club", "DXB", "Dubái"],
  ["Tel Aviv Chess Club", "TAV", "Tel Aviv"],
  ["Cairo Chess Club", "CAI", "El Cairo"],
  ["Johannesburg Chess Club", "JNB", "Johannesburgo"],
  ["Sydney Chess Club", "SYD", "Sídney"],
  ["Auckland Chess Club", "AKL", "Auckland"],
];

/** Superliga de Campeones — clubes ficticios de leyenda, el último escalón. */
export const CLUB_POOL_CAMPEONES: ClubEntry[] = [
  ["Círculo de Caïssa", "CAI", "Ginebra"],
  ["Club Philidor", "PHI", "París"],
  ["Academia Morphy", "MOR", "Nueva Orleans"],
  ["Orden de Ruy López", "RUY", "Salamanca"],
  ["Sociedad Greco", "GRE", "Roma"],
  ["Círculo Steinitz", "STE", "Praga"],
  ["Escuela Capablanca", "CAP", "La Habana"],
  ["Taller Alekhine", "ALE", "Moscú"],
  ["Dojo Botvinnik", "BOT", "San Petersburgo"],
  ["Federación Fischer", "FIS", "Reikiavik"],
  ["Círculo Kaspárov", "KAS", "Bakú"],
  ["Escuela Carlsen", "CAR", "Oslo"],
];

/**
 * Nombres de relleno para los clubes bot. Combinan piezas neutras para que no
 * se confundan con los clubes "de verdad" de cada escalera.
 */
const BOT_PREFIX = ["Club", "Escuela", "Círculo", "Peña", "Unión", "Ateneo", "Club Deportivo", "Agrupación"];
const BOT_MID = [
  "Ajedrez", "Escacs", "Ajedrez de", "Escacs de", "Torre", "Alfil", "Gambito", "Peón", "Dama", "Caballo",
];
const BOT_PLACES = [
  "Levante", "Ponent", "Turia", "Mestalla", "Cabanyal", "Alameda", "Serranía", "Ribera", "Vall d'Albaida",
  "Marina", "Plana", "Palància", "Sant Vicent", "Xúquer", "Albufera", "Maestrat",
];

/** Genera un club bot con nombre, abreviatura de 3 letras y ciudad. */
export function makeBotClub(seedIndex: number): ClubEntry {
  const a = BOT_PREFIX[(seedIndex * 7 + 3) % BOT_PREFIX.length]!;
  const b = BOT_MID[(seedIndex * 11 + 5) % BOT_MID.length]!;
  const c = BOT_PLACES[(seedIndex * 13 + 1) % BOT_PLACES.length]!;
  const name = `${a} ${b} ${c}`;
  // abreviatura a partir de la ciudad, en ASCII y siempre 3 letras
  const clean = c
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z]/g, "")
    .toUpperCase()
    .padEnd(3, "X");
  const short = `${clean[0]}${clean[1]}${clean[2]}`;
  return [name, short, c];
}

/** Todos los pools por escalera, para poder recorrerlos sin condicionales. */
export const CLUB_POOLS = {
  valenciana: CLUB_POOL_VALENCIANA,
  espana: CLUB_POOL_ESPANA,
  europa: CLUB_POOL_EUROPA,
  mundial: CLUB_POOL_MUNDIAL,
  campeones: CLUB_POOL_CAMPEONES,
} as const;

export type TierId = keyof typeof CLUB_POOLS;

/** Comprueba que ninguna abreviatura se repita dentro de un pool (y que sea ASCII de 3). */
export function validatePool(pool: ClubEntry[], label: string): string[] {
  const errors: string[] = [];
  const seen = new Map<string, string>();
  for (const [name, short, city] of pool) {
    if (!/^[A-Z0-9]{3}$/.test(short)) errors.push(`${label}: abreviatura no válida "${short}" en ${name}`);
    if (seen.has(short)) errors.push(`${label}: abreviatura repetida ${short} (${seen.get(short)} y ${name})`);
    seen.set(short, name);
    if (!city.trim()) errors.push(`${label}: ${name} sin ciudad`);
  }
  return errors;
}
