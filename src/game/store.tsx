import { LIFE_VERSION, migrateLife, respondToOffer, renewPlayerContract, type ContractProposal } from "./life";
import { applyReward, type Reward } from "./rewards";
import { CLUBS_VERSION } from "./clubs";
import type React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  FILIAL_LETTERS,
  MIN_SQUAD,
  START_DIVISION,
  START_TIER,
  createFilial,
  nextFilialCost,
  resetFilialLeague,
  squadLimit,
  youthLimit,
  SCOUT_COST,
  applyInvite,
  makeFixtures,
  makeFreeAgents,
  makePreseason,
  makeYouth,
  makeYouthRivals,
  makeWorld,
  tierOf,
  YOUTH_START_DIVISION,
  makeYouthPlayer,
  randomPM,
  newCampaign,
  newGame,
  playRound,
  playerValue,
  runFestival,
  startLeague,
  startNewSeason,
  holdTribute as holdTributeFn,
} from "./engine";
import { buyEquipment as buyEquipmentFn, claimGrant as claimGrantFn, holdEvent as holdEventFn, newClubHouse, signSponsor as signSponsorFn } from "./club";
import {
  checkAfterEvent,
  checkAfterFestivalStar,
  checkAfterGrant,
  checkAfterPromote,
  checkAfterSell,
  checkAfterSign,
  checkAfterSponsor,
  checkAchievements,
} from "./achievements";
import {
  FILIAL_ROLE,
  buyDiscount,
  hireCost,
  hired,
  makeStaffMarket,
  renewCost,
  roleLabel,
  saleMultiplier,
  type StaffRole,
} from "./staff";
import type { GameState, Player, TrainingKey } from "./types";

const KEY = "interclubs-manager-26";

type Ctx = {
  state: GameState | null;
  start: (club: string, manager: string) => void;
  reset: () => void;
  negotiateOffer: (offerId: string, proposal: ContractProposal | 'release') => { ok: boolean; message: string };
  renewPlayer: (playerId: string, proposal: ContractProposal) => { ok: boolean; message: string };
  next: (agreedDraws?: number[], userScores?: number[]) => void;
  setTraining: (playerId: string, key: TrainingKey) => void;
  setLineup: (ids: string[]) => void;
  signPlayer: (playerId: string, years?: number) => { ok: boolean; message: string };
  sellPlayer: (playerId: string) => { ok: boolean; message: string };
  promoteYouth: (playerId: string) => { ok: boolean; message: string };
  scoutYouth: () => { ok: boolean; message: string };
  acceptInvite: (inviteId: string, squadIds?: string[]) => void;
  holdTribute: (retiredId: string) => void;
  holdFestival: () => void;
  beginLeague: () => void;
  newSeason: () => void;
  buyFilial: () => { ok: boolean; message: string };
  buyEquipment: (itemId: string) => void;
  signSponsor: (sponsorId: string) => void;
  holdEvent: (kind: string) => void;
  claimGrant: (grantId: string) => void;
  hireStaff: (candidateId: string, years?: number) => { ok: boolean; message: string };
  renewStaff: (role: StaffRole, years?: number) => { ok: boolean; message: string };
  fireStaff: (role: StaffRole) => void;
  toggleAutoTraining: () => void;
  solvePlaza: (week: string, puzzleId: string, correct: boolean) => void;
  redeemReward: (reward: Reward, target: string) => { ok: boolean; message: string };
};


const g = globalThis as { __icm26Ctx?: React.Context<Ctx | null> };
const GameContext = (g.__icm26Ctx ??= createContext<Ctx | null>(null));

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const loaded = JSON.parse(raw) as GameState;
        if ((loaded.saveVersion ?? 0) > LIFE_VERSION) throw new Error("Este guardado pertenece a una versión posterior del juego.");
        if (!Array.isArray(loaded.teams) || !loaded.teams.some(t => t.isUser)) {
          throw new Error("La partida guardada no contiene el equipo del jugador.");
        }
        // Una copia previa a la migración, sin sustituir copias anteriores.
        // Si el almacenamiento no tiene espacio, se conserva el original sin
        // sobreescribirlo hasta que el usuario pueda liberar espacio.
        const backupKey = `${KEY}-backup-before-v2`;
        if (!loaded.saveVersion || loaded.saveVersion < 2) {
          if (!localStorage.getItem(backupKey)) localStorage.setItem(backupKey, raw);
        }
        if ((loaded.saveVersion ?? 0) < LIFE_VERSION && !localStorage.getItem(`${KEY}-backup-before-v3`)) {
          localStorage.setItem(`${KEY}-backup-before-v3`, raw);
        }
        loaded.training ??= {};
        loaded.results ??= [];
        loaded.news ??= [];
        loaded.lineup ??= [];
        // partidas guardadas antes del mercado de fichajes
        if (!loaded.market) loaded.market = makeFreeAgents(8, 56);
        // partidas guardadas antes de la cantera
        if (loaded.teams.some((t) => !t.youth)) {
          loaded.teams.forEach((t) => {
            if (!t.youth) t.youth = makeYouth(6, 46);
            t.youth.forEach((p) => {
              if (!loaded.training[p.id]) loaded.training[p.id] = "medioJuego";
            });
          });
        }
        // liga de cantera: competición paralela con sus propios rivales
        if (loaded.youthDivision === undefined) loaded.youthDivision = YOUTH_START_DIVISION;
        if (!loaded.youthRivals || loaded.youthRivals.length === 0) {
          loaded.youthRivals = makeYouthRivals(loaded.youthDivision, loaded.season);
        }
        if (!loaded.youthFixtures || loaded.youthFixtures.length === 0) {
          loaded.youthFixtures = makeFixtures([{ id: "y0" } as never, ...loaded.youthRivals] as never);
        }
        if (!loaded.youthPalmares) loaded.youthPalmares = [];
        // partidas guardadas antes de la progresión de temporada
        loaded.teams.forEach((t) =>
          [...t.players, ...(t.youth ?? [])].forEach((p) => {
            if (!p.seasonStart) p.seasonStart = { elo: p.elo, skills: { ...p.skills }, pieces: { ...p.pieces } };
          }),
        );
        if (!loaded.youthResults) loaded.youthResults = [];
        // partidas guardadas antes de la campaña de entrenamientos
        if (!loaded.campaign) {
          const userTeam = loaded.teams.find((t) => t.isUser)!;
          loaded.campaign = newCampaign(loaded.round, userTeam);
        }
        // partidas guardadas antes de la pretemporada
        if (!loaded.phase) loaded.phase = "liga";
        if (!loaded.preseason) loaded.preseason = makePreseason();
        if (!loaded.palmares) loaded.palmares = [];
        if (loaded.division === undefined) loaded.division = START_DIVISION;
        // El formato original tenía siete divisiones globales, dos nacionales.
        // Convertirlas por equivalencia, sin degradar a los clubes avanzados.
        if (!loaded.tier) {
          const old = Math.max(0, Math.min(6, loaded.division));
          loaded.tier = old < 2 ? "espana" : "valenciana";
          loaded.division = old < 2 ? old + 1 : old - 1;
          (loaded.world ?? []).forEach(l => {
            if (!l.tier) {
              const d = Math.max(0, Math.min(6, l.division));
              l.tier = d < 2 ? "espana" : "valenciana";
              l.division = d < 2 ? d + 1 : d - 1;
            }
          });
        }
        // partidas guardadas con la división fuera de rango (se usaba el índice
        // global de DIVISIONS en vez del de la escalera): se recoloca.
        const maxDiv = tierOf((loaded.tier ?? START_TIER) as never).divisions.length - 1;
        if (loaded.division < 0 || loaded.division > maxDiv) loaded.division = maxDiv;
        if (!loaded.filiales) loaded.filiales = [];
        if (!loaded.club) loaded.club = newClubHouse();
        else {
          loaded.club.equipment ??= {};
          loaded.club.trophies ??= [];
          loaded.club.sponsorId ??= null;
          loaded.club.eventsHeld ??= 0;
          loaded.club.grantsClaimed ??= [];
          loaded.club.eventLog ??= [];
        }
        if (!loaded.achievements) loaded.achievements = [];
        if (!loaded.retired) loaded.retired = [];
        // partidas guardadas antes del departamento técnico
        if (!loaded.staffHired) loaded.staffHired = {};
        if (!loaded.staffMarket) loaded.staffMarket = makeStaffMarket();
        if (loaded.autoTraining === undefined) loaded.autoTraining = false;
        // partidas guardadas antes del potencial máximo, los contratos y el resto de ligas
        const fixPm = (p: { pm?: number; potential: number }) => {
          if (typeof p.pm !== "number") p.pm = randomPM(p.potential);
        };
        loaded.teams.forEach((t) => [...t.players, ...(t.youth ?? [])].forEach(fixPm));
        (loaded.market ?? []).forEach(fixPm);
        loaded.filiales.forEach((f) => {
          if (!f.rivalPts || f.rivalPts.length !== 7) f.rivalPts = Array.from({ length: 7 }, () => 0);
          // partidas guardadas antes de las escaleras de filiales
          if (!f.tier) {
            const d = Math.max(0, Math.min(6, f.division));
            f.tier = d < 2 ? "espana" : "valenciana";
            f.division = d < 2 ? d + 1 : d - 1;
          }
        });
        // partidas guardadas antes de la liga propia de cada filial
        loaded.filiales.forEach((f) => {
          const completedOwn = (f.results ?? []).filter(r => r.homeId === `f${f.letter}` || r.awayId === `f${f.letter}`).length;
          if (!f.rivals || f.rivals.length === 0 || !f.fixtures || f.fixtures.length === 0 || !f.results || f.played > completedOwn) {
            // La liga anterior solo guardaba puntos agregados: no inventar
            // resultados ni sustituirla a mitad de temporada.
            f.legacySeason = true;
          }
        });
        if (!loaded.staffContracts) loaded.staffContracts = {};
        // partidas guardadas antes del mundo completo: se rehace con todas las escaleras
        if (!loaded.world || loaded.world.some((l) => !l.tier) || !loaded.world.some((l) => l.own)) {
          // Mantener las ligas simuladas existentes y sus resultados. Completar
          // únicamente las categorías que faltan y actualizar la liga propia.
          const existing = (loaded.world ?? []).filter(l => l.tier && !l.own);
          const complete = makeWorld((loaded.tier ?? START_TIER) as never, loaded.division, loaded.season, {
            teams: loaded.teams,
            results: loaded.results,
          });
          loaded.world = complete.map(l => l.own ? l : existing.find(old => old.tier === l.tier && old.division === l.division) ?? l);
        }
        // partidas guardadas antes del catálogo de clubes en clubs.ts
        if (loaded.clubsVersion === undefined) loaded.clubsVersion = CLUBS_VERSION;
        migrateLife(loaded);
        setState(loaded);
      }
    } catch (error) {
      console.error("No se ha podido cargar la partida; el guardado original no se ha modificado.", error);
      setLoadError("No se ha podido cargar la partida. El guardado original sigue en este dispositivo. Libera espacio o guarda una copia antes de intentarlo de nuevo.");
    }
  }, []);

  useEffect(() => {
    if (state) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch (error) { console.error("No se ha podido guardar la partida", error); setLoadError("No se ha podido guardar la partida. Libera espacio en el dispositivo antes de continuar."); }
    }
  }, [state]);

  const start = useCallback((club: string, manager: string) => setState(newGame(club, manager)), []);
  const reset = useCallback(() => {
    localStorage.removeItem(KEY);
    localStorage.removeItem("interclubs-manager-26-live-v1");
    setState(null);
  }, []);
  const next = useCallback(
    (agreedDraws?: number[], userScores?: number[]) => setState((s) => (s ? checkAchievements(playRound(s, agreedDraws, userScores)) : s)),
    [],
  );
  const negotiateOffer = useCallback((offerId: string, proposal: ContractProposal | 'release') => {
    if (!state) return { ok: false, message: "No hay partida." };
    const result = respondToOffer(state, offerId, proposal);
    if (result.state !== state) setState(result.state);
    return { ok: result.ok, message: result.message };
  }, [state]);
  const renewPlayer = useCallback((playerId: string, proposal: ContractProposal) => {
    if (!state) return { ok: false, message: "No hay partida." };
    const result = renewPlayerContract(state, playerId, proposal);
    if (result.state !== state) setState(result.state);
    return { ok: result.ok, message: result.message };
  }, [state]);
  const setTraining = useCallback(
    (playerId: string, key: TrainingKey) =>
      setState((s) => (s ? { ...s, training: { ...s.training, [playerId]: key } } : s)),
    [],
  );
  const setLineup = useCallback((ids: string[]) => setState((s) => (s ? { ...s, lineup: ids } : s)), []);

  const signPlayer = useCallback(
    (playerId: string, years = 2) => {
      if (!state) return { ok: false, message: "No hay partida en curso." };
      const club = state.teams.find((t) => t.isUser);
      const player = state.market.find((p) => p.id === playerId);
      if (!club || !player) return { ok: false, message: "Ese jugador ya no está disponible." };
      const price = Math.round(playerValue(player) * buyDiscount(state));
      if (club.players.length >= squadLimit(state))
        return { ok: false, message: `La plantilla está llena (máx. ${squadLimit(state)}).` };
      if (club.budget < price) return { ok: false, message: "Presupuesto insuficiente para este fichaje." };

      setState((s) =>
        s
          ? checkAfterSign({
              ...s,
              teams: s.teams.map((t) =>
                t.isUser
                  ? { ...t, budget: t.budget - price, players: [...t.players, { ...player, contractYears: years }] }
                  : t,
              ),
              market: s.market.filter((p) => p.id !== playerId),
              training: { ...s.training, [player.id]: "medioJuego" as const },
              news: [
                `Fichaje: ${player.name} (Elo ${player.elo}) firma ${years} ${years === 1 ? "año" : "años"} por ${price.toLocaleString("es-ES")} €.`,
                ...s.news,
              ].slice(0, 25),
            })
          : s,
      );
      return {
        ok: true,
        message: `${player.name} firma ${years} ${years === 1 ? "año" : "años"} por ${price.toLocaleString("es-ES")} €.`,
      };
    },
    [state],
  );

  const sellPlayer = useCallback(
    (playerId: string) => {
      if (!state) return { ok: false, message: "No hay partida en curso." };
      const club = state.teams.find((t) => t.isUser);
      const player = club?.players.find((p) => p.id === playerId);
      if (!club || !player) return { ok: false, message: "Ese jugador ya no está en tu plantilla." };
      if (club.players.length <= MIN_SQUAD)
        return { ok: false, message: `Necesitas al menos ${MIN_SQUAD} jugadores en plantilla.` };
      const fee = Math.round(playerValue(player) * 0.7 * saleMultiplier(state));

      setState((s) =>
        s
          ? checkAfterSell({
              ...s,
              teams: s.teams.map((t) =>
                t.isUser
                  ? { ...t, budget: t.budget + fee, players: t.players.filter((p) => p.id !== playerId) }
                  : t,
              ),
              lineup: s.lineup.filter((id) => id !== playerId),
              market: [player, ...s.market].slice(0, 12),
              news: [`Venta: ${player.name} deja el club por ${fee.toLocaleString("es-ES")} €.`, ...s.news].slice(0, 25),
            })
          : s,
      );
      return { ok: true, message: `${player.name} vendido por ${fee.toLocaleString("es-ES")} €.` };
    },
    [state],
  );

  const promoteYouth = useCallback(
    (playerId: string) => {
      if (!state) return { ok: false, message: "No hay partida en curso." };
      const club = state.teams.find((t) => t.isUser);
      const player = club?.youth.find((p) => p.id === playerId);
      if (!club || !player) return { ok: false, message: "Ese canterano ya no está en la academia." };
      if (club.players.length >= squadLimit(state))
        return { ok: false, message: `La plantilla está llena (máx. ${squadLimit(state)}).` };
      if (player.age < 16) return { ok: false, message: `${player.name} aún es muy joven (mínimo 16 años).` };

      setState((s) =>
        s
          ? checkAfterPromote({
              ...s,
              teams: s.teams.map((t) =>
                t.isUser
                  ? {
                      ...t,
                      players: [...t.players, { ...player, salary: Math.round((player.elo - 1000) * 6) }],
                      youth: t.youth.filter((p) => p.id !== playerId),
                    }
                  : t,
              ),
              news: [
                `Cantera: ${player.name} (${player.age} años, Elo ${player.elo}) sube al primer equipo.`,
                ...s.news,
              ].slice(0, 25),
            })
          : s,
      );
      return { ok: true, message: `${player.name} promociona al primer equipo.` };
    },
    [state],
  );

  const scoutYouth = useCallback(() => {
    if (!state) return { ok: false, message: "No hay partida en curso." };
    const club = state.teams.find((t) => t.isUser);
    if (!club) return { ok: false, message: "No hay club." };
    if (club.youth.length >= youthLimit(state))
      return { ok: false, message: `La cantera está llena (máx. ${youthLimit(state)}).` };
    if (club.budget < SCOUT_COST) return { ok: false, message: "Presupuesto insuficiente para captar." };
    const kid = makeYouthPlayer(46);

    setState((s) =>
      s
        ? {
            ...s,
            teams: s.teams.map((t) =>
              t.isUser ? { ...t, budget: t.budget - SCOUT_COST, youth: [...t.youth, kid] } : t,
            ),
            training: { ...s.training, [kid.id]: "medioJuego" as const },
            news: [`Captación: ${kid.name} (${kid.age} años, techo ${kid.potential}) entra en la cantera.`, ...s.news].slice(0, 25),
          }
        : s,
    );
    return { ok: true, message: `${kid.name} se incorpora a la cantera.` };
  }, [state]);

  const acceptInvite = useCallback(
    (inviteId: string, squadIds?: string[]) => setState((s) => (s ? applyInvite(s, inviteId, squadIds) : s)),
    [],
  );
  const holdTribute = useCallback(
    (retiredId: string) => setState((s) => (s ? holdTributeFn(s, retiredId) : s)),
    [],
  );
  const holdFestival = useCallback(
    () =>
      setState((s) => {
        if (!s) return s;
        const { state: next, signed } = runFestival(s);
        return signed ? checkAfterFestivalStar(next, signed) : next;
      }),
    [],
  );
  const beginLeague = useCallback(() => setState((s) => (s ? startLeague(s) : s)), []);
  const newSeason = useCallback(() => setState((s) => (s ? checkAchievements(startNewSeason(s)) : s)), []);

  const buyFilial = useCallback(() => {
    if (!state) return { ok: false, message: "No hay partida en curso." };
    const club = state.teams.find((t) => t.isUser);
    const cost = nextFilialCost(state);
    if (!club) return { ok: false, message: "No hay club." };
    if (cost === null) return { ok: false, message: "Ya tienes los equipos B, C y D." };
    const letter = FILIAL_LETTERS[state.filiales.length]!;
    const role = FILIAL_ROLE[letter]!;
    if (!hired(state, role))
      return {
        ok: false,
        message: `Primero debes fichar al ${roleLabel(role).toLowerCase()} en el departamento técnico.`,
      };
    if (club.budget < cost) return { ok: false, message: "Presupuesto insuficiente para inscribir el filial." };
    setState((s) => (s ? checkAchievements(createFilial(s)) : s));
    return { ok: true, message: `Filial inscrito por ${cost.toLocaleString("es-ES")} €.` };
  }, [state]);

  const buyEquipment = useCallback((itemId: string) => setState((s) => (s ? buyEquipmentFn(s, itemId) : s)), []);
  const signSponsor = useCallback(
    (sponsorId: string) => setState((s) => (s ? checkAfterSponsor(signSponsorFn(s, sponsorId)) : s)),
    [],
  );
  const holdEvent = useCallback(
    (kind: string) => setState((s) => (s ? checkAfterEvent(holdEventFn(s, kind)) : s)),
    [],
  );
  const claimGrant = useCallback(
    (grantId: string) => setState((s) => (s ? checkAfterGrant(claimGrantFn(s, grantId)) : s)),
    [],
  );

  const hireStaff = useCallback(
    (candidateId: string, years = 2) => {
      if (!state) return { ok: false, message: "No hay partida en curso." };
      const cand = state.staffMarket?.find((c) => c.id === candidateId);
      const club = state.teams.find((t) => t.isUser);
      if (!cand || !club) return { ok: false, message: "Ese técnico ya no está disponible: la cartera cambia cada jornada." };
      if (state.staffHired?.[cand.role]) return { ok: false, message: "Ya tienes un técnico en ese puesto. Despídelo primero." };
      const cost = hireCost(cand, years);
      if (club.budget < cost) return { ok: false, message: `Presupuesto insuficiente: la ficha por ${years} ${years === 1 ? "año" : "años"} es de ${cost.toLocaleString("es-ES")} €.` };
      setState((s) =>
        s
          ? {
              ...s,
              teams: s.teams.map((t) => (t.isUser ? { ...t, budget: t.budget - cost } : t)),
              staffHired: { ...s.staffHired, [cand.role]: cand },
              staffContracts: { ...s.staffContracts, [cand.role]: years },
              staffMarket: (s.staffMarket ?? []).filter((c) => c.id !== candidateId),
              news: [
                `Departamento técnico: ${cand.name} (${cand.age} años) firma ${years} ${years === 1 ? "año" : "años"} como ${roleLabel(cand.role).toLowerCase()} (-${cost.toLocaleString("es-ES")} €).`,
                ...s.news,
              ].slice(0, 25),
            }
          : s,
      );
      return {
        ok: true,
        message: `${cand.name} se incorpora al cuerpo técnico por ${years} ${years === 1 ? "año" : "años"}.`,
      };
    },
    [state],
  );

  const renewStaff = useCallback(
    (role: StaffRole, years = 2) => {
      if (!state) return { ok: false, message: "No hay partida en curso." };
      const cur = hired(state, role);
      const club = state.teams.find((t) => t.isUser);
      if (!cur || !club) return { ok: false, message: "No hay técnico que renovar en ese puesto." };
      const cost = renewCost(cur, years);
      if (club.budget < cost)
        return { ok: false, message: `Presupuesto insuficiente: la renovación pide ${cost.toLocaleString("es-ES")} € (un ${cur.renewPct}% más).` };
      setState((s) =>
        s
          ? {
              ...s,
              teams: s.teams.map((t) => (t.isUser ? { ...t, budget: t.budget - cost } : t)),
              staffContracts: { ...s.staffContracts, [role]: (s.staffContracts[role] ?? 0) + years },
              news: [
                `Renovación: ${cur.name} amplía ${years} ${years === 1 ? "año" : "años"} de contrato pidiendo un ${cur.renewPct}% más (-${cost.toLocaleString("es-ES")} €).`,
                ...s.news,
              ].slice(0, 25),
            }
          : s,
      );
      return { ok: true, message: `${cur.name} renueva ${years} ${years === 1 ? "año" : "años"} más (+${cur.renewPct}% de ficha).` };
    },
    [state],
  );

  const fireStaff = useCallback(
    (role: StaffRole) =>
      setState((s) => {
        if (!s) return s;
        const cur = s.staffHired?.[role];
        if (!cur) return s;
        const contracts = { ...s.staffContracts };
        delete contracts[role];
        return {
          ...s,
          staffHired: { ...s.staffHired, [role]: null },
          staffContracts: contracts,
          news: [`${cur.name} deja el club.`, ...s.news].slice(0, 25),
        };
      }),
    [],
  );

  const toggleAutoTraining = useCallback(
    () => setState((s) => (s ? { ...s, autoTraining: !s.autoTraining } : s)),
    [],
  );

  const solvePlaza = useCallback(
    (week: string, puzzleId: string, correct: boolean) =>
      setState((s) => {
        if (!s) return s;
        const p = s.plaza && s.plaza.week === week ? s.plaza : { week, tried: [], streak: s.plaza?.streak ?? 0 };
        if (p.tried.includes(puzzleId)) return s;
        const streak = correct ? p.streak + 1 : 0;
        const prize = correct ? 1500 + Math.min(streak, 10) * 500 : 0;
        return {
          ...s,
          plaza: { week, tried: [...p.tried, puzzleId], streak },
          teams: prize ? s.teams.map((t) => (t.isUser ? { ...t, budget: t.budget + prize } : t)) : s.teams,
          news: [
            correct
              ? `Reto de la plaza resuelto: +${prize.toLocaleString("es-ES")} € del patrocinio local (racha ${streak}).`
              : "Fallaste el reto de la plaza; la racha vuelve a cero.",
            ...s.news,
          ].slice(0, 25),
        };
      }),
    [],
  );

  const redeemReward = useCallback(
    (reward: Reward, target: string): { ok: boolean; message: string } => {
      let result = { ok: false, message: "No hay partida." };
      const s = state;
      const run = (): GameState | null => {
        if (!s) return s;
        if ((s.redeemed ?? []).includes(reward.id)) {
          result = { ok: false, message: "Este código ya fue canjeado." };
          return s;
        }
        const team = s.teams.find((t) => t.isUser)!;
        const group = target === "cantera" || target === "plantilla";
        const lines: string[] = [];
        const upd = (p: Player) => {
          const ok = group ? (target === "cantera" ? team.youth.includes(p) : team.players.includes(p)) : p.id === target;
          if (!ok) return p;
          const { player, gained } = applyReward(p, reward, group);
          lines.push(`${p.name} +${gained}`);
          return player;
        };
        const teams = s.teams.map((t) => (t.isUser ? { ...t, players: t.players.map(upd), youth: t.youth.map(upd) } : t));
        if (!lines.length) {
          result = { ok: false, message: "Elige un jugador válido." };
          return s;
        }
        const who = group ? (target === "cantera" ? "toda la cantera" : "toda la plantilla") : lines[0]!.split(" +")[0];
        result = { ok: true, message: `${reward.label}: ${lines.join(", ")}.` };
        return {
          ...s,
          teams,
          redeemed: [...(s.redeemed ?? []), reward.id],
          news: [`Recompensa QR canjeada (${reward.label} nivel ${reward.fuerza}) para ${who}.`, ...s.news].slice(0, 25),
        };
      };
      const ns = run();
      if (ns && ns !== s) setState(ns);
      return result;
    },
    [state],
  );

  const value = useMemo(
    () => ({
      state, start, reset, next, negotiateOffer, renewPlayer, setTraining, setLineup, signPlayer, sellPlayer, promoteYouth, scoutYouth,
      acceptInvite, holdFestival, holdTribute, beginLeague, newSeason, buyFilial,
      buyEquipment, signSponsor, holdEvent, claimGrant, hireStaff, renewStaff, fireStaff, toggleAutoTraining,
      solvePlaza, redeemReward,
    }),
    [state, start, reset, next, negotiateOffer, renewPlayer, setTraining, setLineup, signPlayer, sellPlayer, promoteYouth, scoutYouth,
      acceptInvite, holdFestival, holdTribute, beginLeague, newSeason, buyFilial,
      buyEquipment, signSponsor, holdEvent, claimGrant, hireStaff, renewStaff, fireStaff, toggleAutoTraining,
      solvePlaza, redeemReward],
  );

  if (loadError) return <div role="alert" style={{ padding: 24, background: "#201914", color: "white" }}>
    {loadError}<p>Recarga la página cuando hayas solucionado el problema; no inicies una partida nueva para no sobrescribir el guardado.</p>
    <button type="button" style={{ textDecoration: "underline", marginTop: 16 }} onClick={() => {
      const data = localStorage.getItem(`${KEY}-backup-before-v3`) ?? localStorage.getItem(`${KEY}-backup-before-v2`) ?? localStorage.getItem(KEY);
      if (!data) return;
      const url = URL.createObjectURL(new Blob([data], {type: "application/json"}));
      const a = document.createElement("a"); a.href = url; a.download = "partida-interclubs-copia.json"; a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }}>Descargar copia de la partida</button>
  </div>;

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame debe usarse dentro de GameProvider");
  return ctx;
}

export function useUserTeam() {
  const { state } = useGame();
  return state?.teams.find((t) => t.isUser) ?? null;
}
