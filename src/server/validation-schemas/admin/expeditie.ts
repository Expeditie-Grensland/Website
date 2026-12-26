import { z } from "zod";
import {
  adminObjectError,
  checkboxSchema,
  dateField,
  idSchema,
  optionalFileReferenceField,
  requiredTextField,
} from "./common.js";

export const expeditieSchema = z.object(
  {
    id: idSchema,
    name: requiredTextField("Naam"),
    subtitle: requiredTextField("Ondertitel"),
    draft: checkboxSchema,
    start_date: dateField("Startdatum"),
    end_date: dateField("Einddatum"),
    persons: z
      .array(requiredTextField("Deelnemer"), {
        error: "Kies minstens één deelnemer",
      })
      .nonempty("Kies minstens één deelnemer"),
    show_map: checkboxSchema,
    countries: z
      .array(requiredTextField("Land"), {
        error: "Vul minstens één land in",
      })
      .nonempty("Vul minstens één land in"),
    background_file: optionalFileReferenceField(
      "Achtergrond",
      ["afbeelding"],
      "expeditie-achtergrond"
    ),
    movie_file: optionalFileReferenceField("Film", ["film-dash"], "expeditie"),
    movie_restricted: checkboxSchema,
    movie_editors: z
      .array(requiredTextField("Filmmonteur"), {
        error: "Ongeldige lijst met filmmonteurs",
      })
      .default([]),
  },
  { error: adminObjectError }
);
