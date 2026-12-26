import { z } from "zod";
import { allValues } from "../../db/enums.js";
import { geoSegmentTypeTexts } from "../../db/geo.js";
import {
  adminObjectError,
  expeditieIdCheckSchema,
  formatFieldLabel,
  intField,
  requiredTextField,
} from "./common.js";

export const segmentSchema = z
  .object(
    {
      description: requiredTextField("Beschrijving"),
      type: z.enum(geoSegmentTypeTexts[allValues], {
        error: "Kies een geldig type (Normaal of Vlucht)",
      }),
      color: requiredTextField("Kleur").regex(/^#[0-9a-z]{6}$/, {
        error: "Kleur moet een geldige kleurcode zijn (bijv. #ff0000)",
      }),
      position_part: intField("Positie"),
      position_total: intField("Totaal aantal posities"),
      person_ids: z
        .array(requiredTextField("Persoon"), {
          error: "Ongeldige lijst met personen",
        })
        .default([]),
      child_ids: z
        .array(
          z.coerce
            .number({
              error: (issue) =>
                `${formatFieldLabel("Kind-segment", issue.path)} is ongeldig`,
            })
            .int({
              error: (issue) =>
                `${formatFieldLabel("Kind-segment", issue.path)} is ongeldig`,
            }),
          { error: "Ongeldige lijst met kind-segmenten" }
        )
        .default([]),
    },
    { error: adminObjectError }
  )
  .refine(
    ({ position_part, position_total }) => position_total >= position_part,
    {
      error: "Positie mag niet groter zijn dan het totaal",
      path: ["position_part"],
    }
  );

export const segmentPrefixParamsSchema = z.object({
  expeditie: expeditieIdCheckSchema,
});
