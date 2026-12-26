import { z } from "zod";
import {
  adminObjectError,
  intField,
  localTimeSchema,
  localTimeTransformer,
  timeZoneSchema,
} from "./common.js";

export const pointSchema = z
  .object(
    {
      person_id: z
        .string({ error: "Kies een persoon" })
        .nonempty("Kies een persoon"),
      expeditie_id: z
        .string({ error: "Kies een expeditie (of 'Geen')" })
        .nonempty("Kies een expeditie (of 'Geen')")
        .transform((x) => (x === "-" ? null : x)),
      team: z.enum(["red", "blue"], {
        error: "Kies een geldig team (Rood of Blauw)",
      }),
      amount: intField("Aantal punten"),
      time_local: localTimeSchema,
      time_zone: timeZoneSchema,
    },
    { error: adminObjectError }
  )
  .transform(localTimeTransformer);
