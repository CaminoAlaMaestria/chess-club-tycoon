import { test } from "node:test";
import assert from "node:assert/strict";
import type { GameState, Player, Team } from "../src/game/types";
import { defaultLife, migrateLife, random } from "../src/game/life";
import { makeStaffCandidate, makeStaffMarket, staffQuality, staffWages } from "../src/game/staff";
import {
  migrateManagement,
  advanceStaffWeek,
  advanceStaffSeason,
  negotiateStaff,
  staffClause,
} from "../src/game/staffManagement";
import { negotiatePlayer } from "../src/game/playerContracts";
import { latestBargain } from "../src/game/bargaining";
import { rivalReport, scoutTrait } from "../src/game/scouting";
import { publicMatchMessage, decisionPrompt, makeLiveBoard, choosePlan } from "../src/game/match";

function player(id: string): Player {
  return {
    id,
    name: id,
    age: 30,
    country: "ESP",
    elo: 1800,
    skills: {
      aperturas: 51,
      medioJuego: 62,
      finales: 73,
      calculo: 48,
      posicional: 66,
      tactica: 87,
      problemista: 39,
      resistencia: 64,
    },
    pieces: { peones: 50, caballos: 50, alfiles: 50, torres: 50, dama: 50, rey: 50 },
    combo: "",
    potential: 95,
    pm: 95,
    form: 60,
    morale: 60,
    fatigue: 10,
    salary: 10000,
    contractYears: 2,
    played: 0,
    points: 0,
    life: defaultLife(),
  };
}
function state(): GameState {
  const teams = [
    {
      id: "u",
      name: "Club propio",
      short: "U",
      city: "Canals",
      isUser: true,
      budget: 2000000,
      players: [player("p")],
      youth: [],
    },
    {
      id: "r",
      name: "Club rival",
      short: "R",
      city: "Xàtiva",
      isUser: false,
      budget: 2000000,
      players: [player("r")],
      youth: [],
    },
  ] as Team[];
  return migrateManagement(
    migrateLife({
      saveVersion: 3,
      season: 2026,
      round: 1,
      clubName: "Prueba",
      teams,
      market: [player("m")],
      news: [],
      training: {},
      lineup: ["p"],
      staffMarket: makeStaffMarket(random(88)),
      staffHired: {},
      staffContracts: {},
    } as unknown as GameState),
  );
}
function employee(s: GameState) {
  const c = makeStaffCandidate("secretario", random(5));
  c.age = 40;
  s.staffMarket = [c];
  return c;
}
const proposal = { salary: 100, years: 2, teachingPay: 0, flexibleSchedule: false };

test("v4 migration preserves current contracts, finances, attributes and is idempotent", () => {
  const s = state();
  s.saveVersion = 3;
  const c = employee(s);
  s.staffHired["secretario"] = c;
  s.staffContracts["secretario"] = 4;
  const before = JSON.stringify({
    teams: s.teams,
    staff: s.staffHired,
    contracts: s.staffContracts,
    market: s.staffMarket,
  });
  migrateManagement(s);
  const once = JSON.stringify(s);
  migrateManagement(s);
  assert.equal(JSON.stringify(s), once);
  assert.equal(s.saveVersion, 4);
  assert.equal(
    JSON.stringify({
      teams: s.teams,
      staff: s.staffHired,
      contracts: s.staffContracts,
      market: s.staffMarket,
    }),
    before,
  );
});
test("scouting with no secretary exposes no private attributes", () => {
  const s = state();
  assert.deepEqual(rivalReport(s, s.teams[1]!.players[0]!), []);
  assert.equal(scoutTrait(s, s.teams[1]!.players[0]!, "tactica"), "Sin observar");
});
test("secretary unlocks 2 / 4 / 8 traits and expert sports observations, no PM or private life", () => {
  const s = state(),
    c = employee(s),
    p = s.teams[1]!.players[0]!;
  s.staffHired["secretario"] = c;
  for (const [q, n] of [
    [42, 2],
    [60, 4],
    [75, 8],
    [90, 11],
  ]) {
    c.quality = q!;
    const rows = rivalReport(s, p);
    assert.equal(rows.length, n);
    assert.ok(!JSON.stringify(rows).includes("potential"));
    assert.ok(!JSON.stringify(rows).includes("relationship"));
  }
});
test("scouting intervals are stable, nested, bounded and never reveal exact raw trait", () => {
  const s = state(),
    c = employee(s),
    p = s.teams[1]!.players[0]!;
  s.staffHired["secretario"] = c;
  let width = 100;
  for (const q of [42, 60, 75, 90]) {
    c.quality = q;
    const text = scoutTrait(s, p, "tactica");
    const [lo, hi] = text.split(" ")[0]!.split("–").map(Number);
    assert.ok(lo! <= p.skills.tactica && hi! >= p.skills.tactica);
    assert.ok(hi! - lo! < width);
    width = hi! - lo!;
    assert.equal(scoutTrait(JSON.parse(JSON.stringify(s)), p, "tactica"), text);
  }
});
test("decision prompt and new plan history contain no rival ratings", () => {
  const s = state(),
    p = s.teams[0]!.players[0]!,
    r = s.teams[1]!.players[0]!;
  const b = makeLiveBoard("privacy", true, p, r);
  assert.ok(!decisionPrompt(b).includes("87"));
  b.moves = Array(16).fill("e4"); // choosePlan only checks ply count; no chess replay needed here
  b.decisions = 0;
  b.over = false;
  const chosen = choosePlan(b, "attack", p, r);
  assert.ok(!chosen.messages.join(" ").includes("frente a"));
  assert.ok(!chosen.messages.join(" ").includes("/87"));
});
test("new staff market heavily favors modest staff; elite is rare", () => {
  const rng = random(764);
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 20000; i++) {
    const q = staffQuality(rng);
    counts[q < 60 ? 0 : q < 75 ? 1 : q < 90 ? 2 : 3]!++;
  }
  assert.ok(counts[0]! > counts[1]! * 2);
  assert.ok(counts[1]! > counts[2]! * 2);
  assert.ok(counts[2]! > counts[3]! * 5);
  assert.ok(counts[3]! > 0);
});
test("staff market refreshes once per league week, not when reopening a screen", () => {
  const s = state();
  advanceStaffWeek(s);
  const first = JSON.stringify(s.staffMarket);
  advanceStaffWeek(s);
  assert.equal(JSON.stringify(s.staffMarket), first);
  s.round++;
  advanceStaffWeek(s);
  assert.notEqual(JSON.stringify(s.staffMarket), first);
  assert.equal(s.staffMarket.length, 22);
});
test("staff hire counteroffer survives JSON save and accepting it charges exactly once", () => {
  const s = state(),
    c = employee(s);
  const before = s.teams[0]!.budget;
  const a = negotiateStaff(s, c.id, false, { wage: 100, fee: 0, years: 2 });
  assert.equal(a.ok, false);
  assert.equal(a.state.teams[0]!.budget, before);
  const restored = JSON.parse(JSON.stringify(a.state));
  const b = latestBargain(restored, "staff-hire", c.id)!;
  const done = negotiateStaff(restored, c.id, false, {
    wage: b.counter.salary,
    fee: b.counter.fee!,
    years: b.counter.years,
  });
  assert.equal(done.ok, true);
  assert.equal(done.state.teams[0]!.budget, before - b.counter.fee!);
  assert.equal(done.state.staffHired["secretario"]!.wage, b.counter.salary);
  assert.equal(done.state.staffMarket.length, 0);
  assert.equal(
    negotiateStaff(done.state, c.id, false, { wage: 10000, fee: 10000, years: 2 }).state,
    done.state,
  );
});
test("three failed staff bids close negotiation with no random reroll", () => {
  let s = state();
  const c = employee(s);
  for (let i = 0; i < 3; i++)
    s = negotiateStaff(s, c.id, false, { wage: 100, fee: 0, years: 2 }).state;
  assert.equal(latestBargain(s, "staff-hire", c.id)!.status, "closed");
  const b = latestBargain(s, "staff-hire", c.id)!;
  assert.equal(
    negotiateStaff(s, c.id, false, { wage: b.counter.salary, fee: b.counter.fee!, years: 2 }).state,
    s,
  );
});
test("staff renewal increases actual wage and replaces rather than adds years", () => {
  const s = state(),
    c = employee(s);
  s.staffHired["secretario"] = c;
  s.staffContracts["secretario"] = 2;
  const a = negotiateStaff(s, c.id, true, { wage: 100, fee: 0, years: 3 });
  const b = latestBargain(a.state, "staff-renew", c.id)!;
  const r = negotiateStaff(a.state, c.id, true, {
    wage: b.counter.salary,
    fee: b.counter.fee!,
    years: 3,
  });
  assert.equal(r.ok, true);
  assert.equal(r.state.staffContracts["secretario"], 3);
  assert.ok(r.state.staffHired["secretario"]!.wage > c.wage);
  assert.equal(staffWages(r.state), b.counter.salary);
  assert.equal(
    negotiateStaff(r.state, c.id, true, { wage: 99999, fee: 99999, years: 4 }).ok,
    false,
  );
});
test("rival staff transfer pays clause to origin and removes the employee there", () => {
  const s = state();
  const rival = s.rivalStaff![0]!;
  rival.candidate.age = 40;
  const c = rival.candidate;
  const clause = staffClause(rival);
  const budget = s.teams[0]!.budget,
    origin = s.teams[1]!.budget;
  const a = negotiateStaff(s, c.id, false, { wage: 100, fee: 0, years: 2 });
  const b = latestBargain(a.state, "staff-hire", c.id)!;
  const r = negotiateStaff(a.state, c.id, false, {
    wage: b.counter.salary,
    fee: b.counter.fee!,
    years: 2,
  });
  assert.ok(r.ok);
  assert.equal(r.state.teams[0]!.budget, budget - clause - b.counter.fee!);
  assert.equal(r.state.teams[1]!.budget, origin + clause);
  assert.ok(!r.state.rivalStaff!.some((x) => x.candidate.id === c.id));
  migrateManagement(r.state);
  assert.ok(!r.state.rivalStaff!.some((x) => x.candidate.id === c.id));
});
test("technical retirement and contract expiration happen once per season; expired non-retiree returns to market", () => {
  const s = state(),
    c = employee(s);
  s.staffMarket = [];
  c.age = 69;
  s.staffHired["secretario"] = c;
  s.staffContracts["secretario"] = 2;
  const other = makeStaffCandidate("medico", random(3));
  other.age = 40;
  s.staffHired["medico"] = other;
  s.staffContracts["medico"] = 1;
  s.season++;
  advanceStaffSeason(s);
  assert.equal(s.staffHired["secretario"], null);
  assert.equal(s.staffHired["medico"], null);
  assert.ok(s.staffMarket.some((x) => x.id === other.id));
  assert.ok(!s.staffMarket.some((x) => x.id === c.id));
  const text = JSON.stringify(s);
  advanceStaffSeason(s);
  assert.equal(JSON.stringify(s), text);
});
test("staff rejects impossible years, nonfinite terms and unfunded payroll before using attempts", () => {
  const s = state(),
    c = employee(s);
  c.age = 69;
  assert.equal(negotiateStaff(s, c.id, false, { wage: 100, fee: 0, years: 2 }).state, s);
  c.age = 40;
  assert.equal(negotiateStaff(s, c.id, false, { wage: NaN, fee: 0, years: 2 }).state, s);
  s.teams[0]!.budget = 1;
  assert.equal(negotiateStaff(s, c.id, false, { wage: 100, fee: 0, years: 2 }).state, s);
  assert.deepEqual(s.bargains, {});
});
test("player new-contract negotiation returns a counteroffer and can complete without duplicating player", () => {
  const s = state(),
    budget = s.teams[0]!.budget;
  const a = negotiatePlayer(s, "m", "player-hire", proposal, 1500, 8);
  assert.equal(a.ok, false);
  const b = latestBargain(a.state, "player-hire", "m")!;
  const r = negotiatePlayer(
    JSON.parse(JSON.stringify(a.state)),
    "m",
    "player-hire",
    b.counter,
    1500,
    8,
  );
  assert.equal(r.ok, true);
  assert.equal(r.state.market.length, 0);
  assert.equal(r.state.teams[0]!.players.filter((x) => x.id === "m").length, 1);
  assert.equal(r.state.teams[0]!.budget, budget - 1500);
  assert.equal(negotiatePlayer(r.state, "m", "player-hire", b.counter, 1500, 8).state, r.state);
});
test("player renewal has a persisted counteroffer and one signing per season", () => {
  const s = state();
  const a = negotiatePlayer(s, "p", "player-renew", proposal);
  assert.equal(a.ok, false);
  const b = latestBargain(a.state, "player-renew", "p")!;
  const r = negotiatePlayer(a.state, "p", "player-renew", b.counter);
  assert.equal(r.ok, true);
  assert.equal(r.state.teams[0]!.players[0]!.salary, b.counter.salary);
  r.state.round++;
  assert.equal(negotiatePlayer(r.state, "p", "player-renew", b.counter).ok, false);
});
test("retention permits dialogue, acceptance and no double response before external deadline", () => {
  const s = state();
  s.outsideOffers = [
    {
      id: "offer",
      playerId: "p",
      clubId: "r",
      salary: 20000,
      years: 3,
      teachingPay: 4000,
      flexibleSchedule: true,
      status: "pending",
      deadline: 202604,
      reason: "Docencia",
    },
  ];
  const a = negotiatePlayer(s, "offer", "player-retain", proposal);
  assert.equal(a.ok, false);
  const b = latestBargain(a.state, "player-retain", "offer")!;
  assert.equal(a.state.outsideOffers![0]!.attempted, undefined);
  const r = negotiatePlayer(a.state, "offer", "player-retain", b.counter);
  assert.equal(r.ok, true);
  assert.equal(r.state.outsideOffers![0]!.status, "retained");
  assert.equal(negotiatePlayer(r.state, "offer", "player-retain", b.counter).ok, false);
});
test("closed or expired retention cannot be reopened by reloading", () => {
  let s = state();
  s.outsideOffers = [
    {
      id: "o",
      playerId: "p",
      clubId: "r",
      salary: 20000,
      years: 2,
      teachingPay: 0,
      flexibleSchedule: false,
      status: "pending",
      deadline: 202604,
      reason: "Sueldo",
    },
  ];
  for (let i = 0; i < 3; i++) s = negotiatePlayer(s, "o", "player-retain", proposal).state;
  const b = latestBargain(s, "player-retain", "o")!;
  assert.equal(b.status, "closed");
  s = JSON.parse(JSON.stringify(s));
  assert.equal(negotiatePlayer(s, "o", "player-retain", b.counter).state, s);
  s.round = 4;
  assert.equal(negotiatePlayer(s, "o", "player-retain", b.counter).state, s);
});
test("new player terms validate roster, teaching slots and combined staff payroll", () => {
  const s = state();
  assert.equal(negotiatePlayer(s, "m", "player-hire", proposal, 0, 1).state, s);
  assert.equal(negotiatePlayer(s, "m", "player-hire", { ...proposal, salary: NaN }).state, s);
  s.teams[0]!.budget = 20000;
  const c = employee(s);
  c.wage = 2000;
  s.staffHired["secretario"] = c;
  assert.equal(
    negotiatePlayer(s, "m", "player-hire", { ...proposal, salary: 11000 }, 0, 8).state,
    s,
  );
});

test("legacy v3 match messages are redacted in resumed feedback", () => {
  assert.equal(
    publicMatchMessage("Atacar: 60 frente a 61 del rival. No garantiza ganar."),
    "Atacar: No garantiza ganar.",
  );
});
test("retention can still be negotiated before playing its deadline round", () => {
  const s = state();
  s.round = 3;
  s.outsideOffers = [
    {
      id: "last",
      playerId: "p",
      clubId: "r",
      salary: 20000,
      years: 2,
      teachingPay: 0,
      flexibleSchedule: false,
      status: "pending",
      deadline: 202603,
      reason: "Sueldo",
    },
  ];
  const a = negotiatePlayer(s, "last", "player-retain", proposal);
  assert.ok(latestBargain(a.state, "player-retain", "last"));
  assert.equal(a.ok, false);
});
