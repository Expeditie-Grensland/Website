import { z } from "zod";
import {
  adminObjectError,
  idSchema,
  optionalFileReferenceField,
  requiredTextField,
} from "./common.js";

export const afkoSchema = z.object(
  {
    id: idSchema,
    afko: requiredTextField("Afko"),
    definitions: z
      .array(requiredTextField("Definitie"), {
        error: "Vul minstens één definitie in",
      })
      .nonempty("Vul minstens één definitie in"),
    attachment_file: optionalFileReferenceField(
      "Bijlage",
      ["afbeelding", "video", "audio"],
      "afko-voorbeeld"
    ),
  },
  { error: adminObjectError }
);
