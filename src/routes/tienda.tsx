import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { GameLayout } from "@/components/game/Layout";
import { useGame, useUserTeam } from "@/game/store";
import {
  EQUIPMENT,
  comfortScore,
  fatigueRelief,
  moraleBonus,
  ownedCount,
  trainingBonus,
} from "@/game/club";
import { buyDiscount } from "@/game/staff";
import shopkeeper from "@/assets/town/shopkeeper.jpg";
import { useServerFn } from "@tanstack/react-start";
import { getShopAdvice } from "@/lib/shop-advisor.functions";
import type { AdvisorResult } from "@/lib/shop-advisor.server";

export const Route = createFileRoute("/tienda")({
  head: () => ({
    meta: [
      { title: "Bazar de las 64 Casillas — Interclubs Manager 26" },
      {
        name: "description",
        content:
          "Compra tableros, relojes, libros de aperturas y mejoras de confort en la tienda de material del pueblo.",
      },
      { property: "og:title", content: "Bazar de las 64 Casillas — Interclubs Manager 26" },
      {
        property: "og:description",
        content: "Cosme el tendero te vende tableros, relojes y libros para mejorar el club.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Shop />
    </GameLayout>
  ),
});

const eur = (n: number) => `${n.toLocaleString("es-ES")} €`;

const LINES = [
  "Buenas, buenas. Tengo tableros nuevos recién barnizados.",
  "Si compras relojes, los chavales dejan de discutir por el tiempo.",
  "Los libros de aperturas salen caros, pero se notan en la mesa.",
  "Llévate algo y te pongo un café de la máquina, ¿eh?",
];

const CATS = ["Todo", ...Array.from(new Set(EQUIPMENT.map((e) => e.category)))];

function Shop() {
  const { state, buyEquipment } = useGame();
  const team = useUserTeam();
  const [cat, setCat] = useState<string>("Todo");
  const [line, setLine] = useState(0);
  if (!state || !team) return null;


  const club = state.club;
  const discount = buyDiscount(state);
  const cats = CATS;
  const items = EQUIPMENT.filter((e) => cat === "Todo" || e.category === cat);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl leading-none">Bazar de las 64 Casillas</h1>
          <p className="mt-1 text-sm opacity-80">
            Material del club · atractivo {comfortScore(club)} · entrenamiento +
            {Math.round(trainingBonus(club) * 100)}% · fatiga −{fatigueRelief(club)} · moral +{moraleBonus(club)}
          </p>
        </div>
        <div className="px-4 py-2 text-right">
          <div className={`font-display text-2xl ${team.budget < 0 ? "text-destructive" : "text-primary"}`}>
            {eur(team.budget)}
          </div>
          <div className="text-[10px] uppercase tracking-widest opacity-70">Presupuesto</div>
        </div>
      </header>

      {/* Mostrador con el tendero */}
      <section className="flex flex-wrap items-center gap-4">
        <img
          src={shopkeeper}
          alt="Cosme, el tendero"
          loading="lazy"
          width={816}
          height={816}
          className="h-32 w-32 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-[14rem] flex-1">
          <p className="font-display text-2xl leading-none">Cosme, el tendero</p>
          <p className="mt-2 text-sm">{LINES[line % LINES.length]}</p>
          <button
            onClick={() => setLine((n) => n + 1)}
            className="mt-2 text-xs font-bold uppercase tracking-widest opacity-70 hover:opacity-100"
          >
            Seguir hablando →
          </button>
          {discount < 1 ? (
            <p className="mt-2 text-xs text-primary">
              El director de marketing te consigue un {Math.round((1 - discount) * 100)}% de descuento.
            </p>
          ) : null}
        </div>
      </section>

      {/* Estantes */}
      <div className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`px-3 py-1 font-display text-lg tracking-wide ${
              cat === c ? "text-primary underline" : "opacity-70 hover:opacity-100"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <section className="grid gap-3 md:grid-cols-2">
        {items.map((item) => {
          const owned = ownedCount(club, item.id);
          const full = owned >= item.max;
          const price = Math.round(item.price * discount);
          const canBuy = !full && team.budget >= price;
          return (
            <div key={item.id} className="flex items-start gap-4 p-4">
              <span className="text-3xl">{item.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl leading-none">{item.name}</h3>
                  <span className="px-2 py-0.5 text-[10px] uppercase tracking-widest opacity-70">{item.category}</span>
                </div>
                <p className="mt-1 text-xs opacity-80">{item.detail}</p>
                <div className="mt-2 flex h-1.5 gap-1">
                  {Array.from({ length: item.max }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-full flex-1 rounded-full ${i < owned ? "bg-primary" : "bg-foreground/20"}`}
                    />
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-sm tabular-nums opacity-80">
                    {owned}/{item.max} · {eur(price)}
                    {discount < 1 ? <span className="ml-1 line-through opacity-50">{eur(item.price)}</span> : null}
                  </span>
                  <button
                    onClick={() => buyEquipment(item.id)}
                    disabled={!canBuy}
                    className="rounded-md bg-primary px-3 py-1.5 font-display text-base tracking-wide text-primary-foreground disabled:opacity-40"
                  >
                    {full ? "COMPLETO" : "COMPRAR"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <Advisor />
      <History />
    </div>
  );
}

function Advisor() {
  const { state, buyEquipment } = useGame();
  const team = useUserTeam();
  const advise = useServerFn(getShopAdvice);
  const [budget, setBudget] = useState<string>("");
  const [goals, setGoals] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdvisorResult | null>(null);
  if (!state || !team) return null;
  const discount = buyDiscount(state);
  const catalog = EQUIPMENT.map((e) => ({
    id: e.id,
    name: e.name,
    category: e.category,
    price: Math.round(e.price * discount),
    owned: ownedCount(state.club, e.id),
    max: e.max,
    detail: e.detail,
  }));

  const ask = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const b = budget.trim() === "" ? team.budget : Math.max(0, Number(budget) || 0);
      const r = await advise({ data: { budget: b, goals, catalog } });
      if (r.ok) setResult(r.result);
      else setError(r.error);
    } catch {
      setError("No se pudo consultar al asesor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-3">
      <h2 className="text-3xl leading-none">Consejo de Cosme (IA)</h2>
      <p className="text-sm opacity-80">
        Dile cuánto quieres gastar y qué buscas; Cosme repasa tu material y te recomienda qué comprar primero.
      </p>
      <div className="grid gap-3 md:grid-cols-[12rem_1fr_auto] md:items-end">
        <label className="text-xs uppercase tracking-widest opacity-80">
          Presupuesto (€)
          <input
            type="number"
            min={0}
            value={budget}
            placeholder={String(team.budget)}
            onChange={(e) => setBudget(e.target.value)}
            className="mt-1 w-full rounded-md bg-background/40 px-3 py-2 text-base normal-case tracking-normal"
          />
        </label>
        <label className="text-xs uppercase tracking-widest opacity-80">
          Objetivos
          <input
            value={goals}
            maxLength={500}
            placeholder="Ej.: reducir fatiga en partidas lentas y subir la moral"
            onChange={(e) => setGoals(e.target.value)}
            className="mt-1 w-full rounded-md bg-background/40 px-3 py-2 text-base normal-case tracking-normal"
          />
        </label>
        <button
          onClick={ask}
          disabled={loading}
          className="rounded-md bg-primary px-4 py-2 font-display text-lg text-primary-foreground disabled:opacity-50"
        >
          {loading ? "Pensando…" : "Pedir consejo"}
        </button>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {result ? (
        <div className="space-y-3">
          <p className="text-sm italic">«{result.summary}»</p>
          {[...result.recommendations]
            .sort((a, b) => a.priority - b.priority)
            .map((r) => {
              const item = EQUIPMENT.find((e) => e.id === r.itemId);
              const price = item ? Math.round(item.price * discount) : 0;
              const full = item ? ownedCount(state.club, item.id) >= item.max : true;
              return (
                <div key={r.itemId + r.priority} className="flex items-start gap-3">
                  <span className="font-display text-2xl text-primary">{r.priority}</span>
                  <div className="flex-1">
                    <p className="font-display text-xl leading-none">
                      {item?.icon} {r.name} × {r.quantity} · {eur(r.totalCost)}
                    </p>
                    <p className="mt-1 text-sm opacity-90">{r.benefit}</p>
                  </div>
                  {item ? (
                    <button
                      onClick={() => buyEquipment(item.id)}
                      disabled={full || team.budget < price}
                      className="rounded-md bg-primary px-3 py-1 font-display text-primary-foreground disabled:opacity-40"
                    >
                      Comprar 1
                    </button>
                  ) : null}
                </div>
              );
            })}
        </div>
      ) : null}
    </section>
  );
}

function History() {
  const { state } = useGame();
  const log = state?.club.purchaseLog ?? [];
  const total = log.reduce((s, p) => s + p.cost, 0);
  return (
    <section className="space-y-2">
      <h2 className="text-3xl leading-none">Historial de compras</h2>
      {log.length === 0 ? (
        <p className="text-sm opacity-80">Todavía no has comprado nada en el bazar.</p>
      ) : (
        <>
          <p className="text-sm opacity-80">
            {log.length} operaciones · gasto total {eur(total)}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[10px] uppercase tracking-widest opacity-70">
                <tr>
                  <th className="py-1 pr-3">Fecha</th>
                  <th className="py-1 pr-3">Artículo</th>
                  <th className="py-1 pr-3 text-right">Cant.</th>
                  <th className="py-1 text-right">Coste</th>
                </tr>
              </thead>
              <tbody>
                {log.map((p, i) => (
                  <tr key={i} className="border-t border-foreground/10">
                    <td className="py-1 pr-3 whitespace-nowrap">
                      {new Date(p.date).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })}
                      <span className="ml-1 opacity-60">T{p.season}·J{p.round}</span>
                    </td>
                    <td className="py-1 pr-3">{p.name}</td>
                    <td className="py-1 pr-3 text-right tabular-nums">{p.quantity}</td>
                    <td className="py-1 text-right tabular-nums">{eur(p.cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

