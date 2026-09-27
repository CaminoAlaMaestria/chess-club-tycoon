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

export const getShopAdvice = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }) => {
    const { recommendPurchases, AdvisorError } = await import("./shop-advisor.server");
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { ok: false as const, error: "El asesor no está configurado." };
    try {
      return { ok: true as const, result: await recommendPurchases(data, key) };
    } catch (e) {
      return { ok: false as const, error: e instanceof AdvisorError ? e.message : "No se pudo consultar al asesor." };
    }
  });
