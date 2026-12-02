import { test } from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import {
  advanceLife,
  annualPay,
  available,
  defaultLife,
  hash,
  lifeOf,
  lifeRating,
  matchLineup,
  migrateLife,
  offerUtility,
  random,
  renewPlayerContract,
  respondToOffer,
  type OutsideOffer,
} from "../src/game/life";
import {
  advanceBoard,
  choosePlan,
  DECISION_PLIES,
  gameOf,
  makeLiveBoard,
  MAX_PLIES,
  needsDecision,
  PLANS,
  planRating,
} from "../src/game/match";
import type { GameState, Player, Team } from "../src/game/types";

function player(id = "p1", level = 60): Player {
  return {
    id,
    name: id,
    age: 30,
    country: "ESP",
    skills: {
      aperturas: level,
      medioJuego: level,
      finales: level,
      calculo: level,
      posicional: level,
      tactica: level,
      problemista: level,
      resistencia: level,
    },
    pieces: {
      peones: level,
      caballos: level,
      alfiles: level,
      torres: level,
      dama: level,
      rey: level,
    },
    combo: "",
    potential: 80,
    pm: 80,
    form: 60,
    fatigue: 0,
    morale: 60,
    salary: 10000,
    elo: 1800 + (level - 60) * 15,
    contractYears: 2,
    played: 0,
    points: 0,
  };
}
function team(id: string, user: boolean): Team {
  return {
    id,
    name: id,
    short: id,
    city: "València",
    isUser: user,
    budget: 1000000,
    players: Array.from({ length: 6 }, (_, i) => player(`${id}-${i}`)),
    youth: [],
  };
}
function state(): GameState {
  return {
    saveVersion: 2,
    season: 2026,
    round: 1,
    clubName: "Prueba",
    teams: [team("u", true), team("r", false)],
    news: [],
    lineup: ["u-0", "u-1", "u-2", "u-3"],
    training: {},
  } as unknown as GameState;
}
function offer(s: GameState): OutsideOffer {
  const o: OutsideOffer = {
    id: "o1",
    playerId: "u-0",
    clubId: "r",
    salary: 30000,
    years: 3,
    teachingPay: 4000,
    flexibleSchedule: true,
    deadline: s.season * 100 + s.round + 1,
    status: "pending",
    reason: "colegio y conciliación",
  };
  s.outsideOffers = [o];
  return o;
}
function playAll(seed: string, mine = player(), rival = player("r")) {
  let b = makeLiveBoard(seed, true, mine, rival);
  for (let i = 0; i < MAX_PLIES + 5 && !b.over; i++) {
    if (needsDecision(b)) b = choosePlan(b, PLANS[b.decisions % PLANS.length]!, mine, rival);
    b = advanceBoard(b, mine, rival);
  }
  return b;
}
function eventState(low: number, high: number, age = 30) {
  const s = state();
  s.teams[0]!.players[0]!.age = age;
  for (let i = 0; i < 10000; i++) {
    const name = `Club ${i}`;
    const roll = random(hash(`life:2026:1:${name}`))();
    if (roll >= low && roll < high) {
      s.clubName = name;
      return s;
    }
  }
  throw new Error("No deterministic seed found");
}

test("migration v2→v3 is idempotent and preserves sporting/financial data", () => {
  const s = state();
  const original = structuredClone(s);
  migrateLife(s);
  const once = structuredClone(s);
  migrateLife(s);
  assert.deepEqual(s, once);
  assert.equal(s.saveVersion, 3);
  assert.equal(s.teams[0]!.budget, original.teams[0]!.budget);
  assert.equal(s.teams[0]!.players[0]!.elo, 1800);
  assert.equal(s.teams[0]!.players[0]!.salary, 10000);
});
test("temporary personal state affects performance but not permanent Elo", () => {
  const p = player();
  const before = planRating(p, "attack");
  p.life = defaultLife();
  p.life.mood = -12;
  assert.ok(planRating(p, "attack") < before);
  assert.equal(p.elo, 1800);
  assert.ok(lifeRating(p) < 0);
});
test("lineup excludes illness, removes duplicate IDs and fills with healthy substitutes", () => {
  const t = team("u", true);
  t.players[0]!.life = { ...defaultLife(), illnessWeeks: 1 };
  const lineup = matchLineup(t, ["u-0", "u-1", "u-1", "missing"]);
  assert.equal(lineup.length, 4);
  assert.equal(new Set(lineup.map((p) => p.id)).size, 4);
  assert.ok(lineup.every(available));
  assert.equal(lineup[0]!.id, "u-1");
});
test("empty board produces a forfeit, both missing produces half a point each", () => {
  assert.equal(makeLiveBoard("a", true, undefined, player()).score, 0);
  assert.equal(makeLiveBoard("a", true, player(), undefined).score, 1);
  assert.equal(makeLiveBoard("a", true).score, 0.5);
});
test("all six plans are available and relevant skill ratings matter", () => {
  const p = player();
  const base = planRating(p, "simplify");
  p.skills.finales = 95;
  assert.equal(PLANS.length, 6);
  assert.ok(planRating(p, "simplify") > base);
});
test("simulation stops for the first decision, even if advance is called again", () => {
  const p = player();
  const q = player("q");
  let b = makeLiveBoard("first", true, p, q);
  while (!needsDecision(b) && !b.over) b = advanceBoard(b, p, q);
  assert.equal(b.moves.length, DECISION_PLIES[0]);
  assert.equal(advanceBoard(b, p, q), b);
  const chosen = choosePlan(b, "attack", p, q);
  assert.equal(chosen.decisions, 1);
  assert.equal(choosePlan(chosen, "defend", p, q), chosen);
  assert.equal(chosen.moves.length, b.moves.length);
});
test("decisions for black occur only when black has the move", () => {
  const p = player();
  const q = player("q");
  let b = makeLiveBoard("black", false, p, q);
  while (!needsDecision(b) && !b.over) b = advanceBoard(b, p, q);
  assert.equal(b.moves.length, 17);
  assert.equal(b.fen.split(" ")[1], "b");
});
test("same seed and decisions reproduce exactly the same match", () => {
  const a = playAll("stable");
  const c = playAll("stable");
  assert.deepEqual(a, c);
  assert.ok(a.over);
  assert.ok([0, 0.5, 1].includes(a.score!));
  assert.ok(a.moves.length <= MAX_PLIES);
});
test("every displayed move is legal and the final FEN is coherent", () => {
  const b = playAll("legal");
  const g = new Chess();
  for (const uci of b.moves)
    assert.doesNotThrow(() =>
      g.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        ...(uci[4] ? { promotion: uci[4] } : {}),
      }),
    );
  assert.equal(g.fen(), b.fen);
  assert.equal(gameOf(b).fen(), b.fen);
  assert.equal(b.sans.length, b.moves.length);
  if (b.reason.startsWith("Jaque mate")) assert.ok(g.isCheckmate());
});
test("a JSON roundtrip resumes the exact continuation, including RNG and history", () => {
  const p = player();
  const q = player("q");
  let b = makeLiveBoard("resume", true, p, q);
  for (let i = 0; i < 10; i++) b = advanceBoard(b, p, q);
  const loaded = JSON.parse(JSON.stringify(b));
  assert.deepEqual(advanceBoard(loaded, p, q), advanceBoard(b, p, q));
});
test("different instructions change the generated continuation (not a preselected PGN)", () => {
  const p = player();
  const q = player("q");
  let b = makeLiveBoard("plans-differ", true, p, q);
  while (!needsDecision(b) && !b.over) b = advanceBoard(b, p, q);
  let a = choosePlan(b, "attack", p, q),
    d = choosePlan(b, "passive", p, q);
  for (let i = 0; i < 12; i++) {
    a = advanceBoard(a, p, q);
    d = advanceBoard(d, p, q);
  }
  assert.notDeepEqual(a.moves, d.moves);
});
test("life events are generated once per completed week", () => {
  const s = state();
  advanceLife(s);
  const copy = structuredClone(s);
  advanceLife(s);
  assert.deepEqual(s, copy);
});
test("illness blocks availability for the announced number of rounds then heals", () => {
  const s = eventState(0, 0.035);
  advanceLife(s);
  const p = s.teams[0]!.players[0]!;
  assert.ok(lifeOf(p).illnessWeeks >= 1);
  assert.equal(available(p), false);
  const weeks = lifeOf(p).illnessWeeks;
  // Switch club seed to a non-illness roll for subsequent weeks.
  for (let w = 0; w < weeks; w++) {
    s.round++;
    for (let i = 0; i < 10000; i++) {
      const name = `Rest ${i}`;
      if (random(hash(`life:${s.season}:${s.round}:${name}`))() > 0.4) {
        s.clubName = name;
        break;
      }
    }
    advanceLife(s);
  }
  assert.equal(lifeOf(p).illnessWeeks, 0);
});
test("romantic events do not target under-18 players", () => {
  const s = eventState(0.28, 0.32, 17);
  advanceLife(s);
  assert.equal(lifeOf(s.teams[0]!.players[0]!).relationship, "single");
});
test("adult relationships can begin and are stored", () => {
  const s = eventState(0.28, 0.32);
  advanceLife(s);
  assert.equal(lifeOf(s.teams[0]!.players[0]!).relationship, "partner");
});
test("a contract values teaching and family benefits, not just salary", () => {
  const p = player();
  const basic = { salary: 15000, years: 2, teachingPay: 0, flexibleSchedule: false };
  assert.ok(
    offerUtility(p, { ...basic, teachingPay: 4000, flexibleSchedule: true }, false) >
      offerUtility(p, basic, false),
  );
});
test("a valid competitive counteroffer retains the player, without charging twice", () => {
  const s = state();
  const o = offer(s);
  const res = respondToOffer(s, o.id, { ...o, salary: 35000 });
  assert.ok(res.ok);
  assert.equal(res.state.outsideOffers![0]!.status, "retained");
  assert.equal(res.state.teams[0]!.players[0]!.salary, 35000);
  assert.equal(res.state.teams[0]!.budget, s.teams[0]!.budget);
  assert.equal(respondToOffer(res.state, o.id, o).ok, false);
  assert.equal(s.teams[0]!.players[0]!.salary, 10000);
});
test("rejected proposals cannot be retried repeatedly", () => {
  const s = state();
  const o = offer(s);
  const basic = { salary: 10000, years: 1, teachingPay: 0, flexibleSchedule: false };
  const a = respondToOffer(s, o.id, basic);
  assert.equal(a.ok, false);
  assert.ok(a.state.outsideOffers![0]!.attempted);
  const retry = respondToOffer(a.state, o.id, { ...o, salary: 40000 });
  assert.equal(retry.ok, false);
});
test("insufficient budget, NaN and excessive years are rejected without mutation", () => {
  const s = state();
  const o = offer(s);
  s.teams[0]!.budget = 1;
  assert.equal(respondToOffer(s, o.id, o).state, s);
  assert.equal(respondToOffer(s, o.id, { ...o, salary: NaN }).ok, false);
  assert.equal(respondToOffer(s, o.id, { ...o, years: 50 }).ok, false);
});
test("teaching places are limited and teaching pay is included in wages", () => {
  const s = state();
  const o = offer(s);
  s.teams[0]!.players.slice(1, 3).forEach((p) => {
    p.life = defaultLife();
    p.life.benefits.teachingPay = 2000;
  });
  assert.equal(respondToOffer(s, o.id, o).ok, false);
  assert.equal(annualPay(s.teams[0]!.players[1]!), 12000);
});
test("a completed transfer moves the same player, pays compensation and cleans lineup/training", () => {
  const s = state();
  const o = offer(s);
  s.training["u-0"] = "tactica";
  const res = respondToOffer(s, o.id, "release");
  assert.ok(res.ok);
  assert.ok(!res.state.teams[0]!.players.some((p) => p.id === "u-0"));
  assert.ok(res.state.teams[1]!.players.some((p) => p.id === "u-0"));
  assert.equal(res.state.teams[0]!.budget, 1015000);
  assert.equal(res.state.teams[1]!.budget, 985000);
  assert.ok(!res.state.lineup.includes("u-0"));
  assert.equal(res.state.training["u-0"], undefined);
});
test("an unanswered offer resolves at its deadline", () => {
  const s = state();
  const o = offer(s);
  s.round = 2;
  advanceLife(s);
  assert.equal(s.outsideOffers!.find((x) => x.id === o.id)!.status, "left");
});
test("players can leave a short squad; the next match uses forfeits instead of forced renewals", () => {
  const s = state();
  s.teams[0]!.players = s.teams[0]!.players.slice(0, 3);
  const o = offer(s);
  const res = respondToOffer(s, o.id, "release");
  assert.ok(res.ok);
  assert.equal(matchLineup(res.state.teams[0]!).length, 2);
});
test("normal renewal improves conditions, respects budget, and persists benefits", () => {
  const s = state();
  const result = renewPlayerContract(s, "u-0", {
    salary: 12000,
    years: 3,
    teachingPay: 2000,
    flexibleSchedule: true,
  });
  assert.ok(result.ok);
  const p = result.state.teams[0]!.players[0]!;
  assert.equal(p.contractYears, 3);
  assert.equal(annualPay(p), 14000);
  assert.ok(lifeOf(p).benefits.flexibleSchedule);
});
