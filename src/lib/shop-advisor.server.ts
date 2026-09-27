// Consejero de compras 100% local: no usa IA ni gasta créditos.
// Puntúa el catálogo según los objetivos escritos por el mánager y
// rellena la cesta por prioridad sin pasarse del presupuesto.

export type AdvisorInput = {
  budget: number;
  goals: string;
  catalog: { id: string; name: string; category: string; price: number; owned: number; max: number; detail: string }[];
};

export type AdvisorResult = {
  summary: string;
  recommendations: { itemId: string; name: string; quantity: number; totalCost: number; priority: number; benefit: string }[];
};

// Palabras clave -> artículos que las satisfacen (con peso extra).
const KEYWORDS: { words: string[]; boost: Record<string, number> }[] = [
  { words: ["fatiga", "cansancio", "lentas", "resistencia", "desgaste"], boost: { sillas: 6, relojes: 5, cafeteria: 3 } },
  { words: ["moral", "ánimo", "animo", "ambiente", "socios"], boost: { cafeteria: 6, vitrina: 2 } },
  { words: ["entren", "progreso", "mejorar", "nivel", "estudio", "análisis", "analisis", "elo"], boost: { motores: 6, biblioteca: 5, tableros: 3 } },
  { words: ["dinero", "ingresos", "taquilla", "patrocinio", "patrocinadores", "subvenc"], boost: { retransmision: 6, vitrina: 5, cafeteria: 3 } },
  { words: ["prestigio", "atractivo", "imagen", "público", "publico", "afición", "aficion"], boost: { retransmision: 5, vitrina: 5, cafeteria: 3 } },
  { words: ["cantera", "juvenil", "jóvenes", "jovenes", "promesas"], boost: { biblioteca: 4, tableros: 4, motores: 3 } },
];

// Puntuación base por categoría si no hay objetivos concretos.
const BASE_SCORE: Record<string, number> = {
  motores: 5,
  biblioteca: 4,
  tableros: 3,
  relojes: 3,
  sillas: 3,
  cafeteria: 3,
  retransmision: 2,
  vitrina: 2,
};

function benefitFor(id: string, detail: string, goals: string): string {
  const g = goals.toLowerCase();
  const intro =
    /fatiga|cansancio|lentas|resistencia/.test(g) && (id === "sillas" || id === "relojes")
      ? "Justo lo que pides para llegar fresco a las partidas largas. "
      : /entren|progreso|nivel|estudio|análisis|analisis/.test(g) && (id === "motores" || id === "biblioteca" || id === "tableros")
        ? "Acelera el crecimiento de tu plantilla, que es lo que buscas. "
        : /dinero|ingresos|taquilla|patrocinio/.test(g) && (id === "retransmision" || id === "vitrina")
          ? "Se paga sola: más ingresos y mejor imagen ante los patrocinadores. "
          : "";
  return intro + detail;
}

export function recommendPurchases(input: AdvisorInput): AdvisorResult {
  const goals = input.goals.trim().toLowerCase();

  const scored = input.catalog
    .map((item) => {
      let score = BASE_SCORE[item.id] ?? 1;
      if (goals) {
        for (const k of KEYWORDS) {
          if (k.words.some((w) => goals.includes(w))) score += k.boost[item.id] ?? 0;
        }
      }
      // Penaliza lo que ya está completo o casi completo.
      const remaining = item.max - item.owned;
      if (remaining <= 0) score = -1;
      // Relación calidad-precio: los artículos baratos puntúan un poco más.
      score += Math.max(0, 3 - item.price / 4000);
      return { item, score, remaining };
    })
    .filter((s) => s.score > 0 && s.remaining > 0)
    .sort((a, b) => b.score - a.score);

  let left = Math.max(0, Math.floor(input.budget));
  const recommendations: AdvisorResult["recommendations"] = [];

  for (const { item, remaining } of scored) {
    if (recommendations.length >= 5 || left <= 0) break;
    const qty = Math.min(remaining, Math.floor(left / item.price));
    if (qty <= 0) continue;
    const cost = qty * item.price;
    left -= cost;
    recommendations.push({
      itemId: item.id,
      name: item.name,
      quantity: qty,
      totalCost: cost,
      priority: recommendations.length + 1,
      benefit: benefitFor(item.id, item.detail, goals),
    });
  }

  const summary =
    recommendations.length === 0
      ? `Con ${Math.max(0, Math.floor(input.budget))} € no llega para nada del catálogo, amigo. Ahorra un poco más o pide una subvención y vuelve a verme.`
      : `He mirado tu sala y tu bolso: con ${Math.max(0, Math.floor(input.budget))} € esto es lo que más te conviene, en este orden. ${goals ? "He tenido en cuenta lo que me has contado." : "Si me cuentas tus objetivos, afino más el consejo."}`;

  return { summary, recommendations };
}
