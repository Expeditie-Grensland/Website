import { z } from "zod";
import {
  adminObjectError,
  fileNameRegex,
  requiredTextField,
} from "./common.js";

export const fileSchema = z.object(
  {
    name: requiredTextField("Naam").regex(fileNameRegex, {
      error:
        "Naam mag alleen kleine letters, cijfers en enkele streepjes (-) tussen woorden bevatten (bijv. expeditie-achtergrond)",
    }),
    file: z.instanceof(Buffer, {
      error: "Selecteer een afbeeldingsbestand om te uploaden",
    }),
  },
  { error: adminObjectError }
);
