import { z } from "zod";
import {
  adminObjectError,
  idSchema,
  optionalFileReferenceField,
  optionalTextField,
  requiredTextField,
} from "./common.js";

export const wordSchema = z.object(
  {
    id: idSchema,
    word: requiredTextField("Woord"),
    definitions: z
      .array(requiredTextField("Definitie"), {
        error: "Vul minstens één definitie in",
      })
      .nonempty("Vul minstens één definitie in"),
    phonetic: optionalTextField("Phonetisch"),
    attachment_file: optionalFileReferenceField(
      "Bijlage",
      ["afbeelding", "video", "audio"],
      "woord-voorbeeld"
    ),
  },
  { error: adminObjectError }
);
