import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  budget: z.number(),
  goals: z.string().max(1000),
  catalog: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        category: z.string(),
        price: z.number(),
        owned: z.number(),
        max: z.number(),
        detail: z.string(),
      }),
    )
    .max(50),
});

// Consejo de Cosme calculado en local: no usa IA ni gasta créditos.
export const getShopAdvice = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }) => {
    const { recommendPurchases } = await import("./shop-advisor.server");
    return { ok: true as const, result: recommendPurchases(data) };
  });
