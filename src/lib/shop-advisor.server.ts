const RUN_ID = "X-Lovable-AIG-Run-ID";

export type AdvisorInput = {
  budget: number;
  goals: string;
  catalog: { id: string; name: string; category: string; price: number; owned: number; max: number; detail: string }[];
};

export type AdvisorResult = {
  summary: string;
  recommendations: { itemId: string; name: string; quantity: number; totalCost: number; priority: number; benefit: string }[];
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "recommendations"],
  properties: {
    summary: { type: "string" },
    recommendations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["itemId", "name", "quantity", "totalCost", "priority", "benefit"],
        properties: {
          itemId: { type: "string" },
          name: { type: "string" },
          quantity: { type: "integer" },
          totalCost: { type: "integer" },
          priority: { type: "integer" },
          benefit: { type: "string" },
        },
      },
    },
  },
};

export class AdvisorError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function recommendPurchases(input: AdvisorInput, apiKey: string): Promise<AdvisorResult> {
  const prompt = `Eres Cosme, tendero experto en material de clubes de ajedrez. El mánager tiene un presupuesto de ${input.budget} €.
Objetivos del mánager: ${input.goals || "mejorar el club en general"}.
Catálogo (precio unitario ya con descuento; owned = unidades que ya tiene; max = tope):
${JSON.stringify(input.catalog)}
Recomienda compras prioritarias (máximo 5 artículos) cuyo coste total no supere el presupuesto y sin superar max-owned unidades por artículo. Usa los itemId exactos. priority 1 = más urgente. En "benefit" explica en español en 1-2 frases cómo ayuda a sus objetivos. "summary": 2 frases en español con la estrategia general. Si no hay presupuesto suficiente, devuelve lista vacía y explícalo.`;

  const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "fetch" },
    body: JSON.stringify({
      model: "openai/gpt-6-astra",
      input: prompt,
      stream: true,
      store: false,
      reasoning: { effort: "low", summary: "auto" },
      include: ["reasoning.encrypted_content"],
      text: { format: { type: "json_schema", name: "shop_advice", strict: true, schema } },
    }),
  });
  void res.headers.get(RUN_ID);
  if (!res.ok || !res.body) {
    const body = await res.text().catch(() => "");
    let msg = "El asesor no está disponible ahora mismo.";
    try {
      const j = JSON.parse(body);
      msg = j?.error?.message ?? j?.message ?? msg;
    } catch {}
    if (res.status === 402) msg = "Sin créditos de IA. Añade créditos en Settings → Plans & credits.";
    if (res.status === 429) msg = "Demasiadas consultas; espera un momento y vuelve a intentarlo.";
    throw new AdvisorError(res.status, msg);
  }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let text = "";
  let failure: string | null = null;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        const ev = JSON.parse(data);
        if (ev.type === "response.output_text.delta") text += ev.delta ?? "";
        else if (ev.type === "response.refusal.delta") failure = "El asesor ha rechazado la petición.";
        else if (ev.type === "response.failed" || ev.type === "error")
          failure = ev.response?.error?.message ?? ev.message ?? "La consulta ha fallado.";
      } catch {}
    }
  }
  if (failure) throw new AdvisorError(500, failure);
  if (!text) throw new AdvisorError(500, "El asesor no ha devuelto respuesta.");
  return JSON.parse(text) as AdvisorResult;
}
