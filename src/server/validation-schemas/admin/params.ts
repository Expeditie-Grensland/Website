import { z } from "zod";
import { idSchema, personIdSchema } from "./common.js";

export const idParamsSchema = z.object({
  id: idSchema,
});

export const personIdParamsSchema = z.object({
  id: personIdSchema,
});

export const keyParamsSchema = z.object({
  key: z
    .string({ error: "Bestandssleutel ontbreekt" })
    .min(1, "Bestandssleutel ontbreekt"),
});

export const numIdParamsSchema = z.object({
  id: z.coerce.number({ error: "Ongeldig ID in de URL" }),
});
