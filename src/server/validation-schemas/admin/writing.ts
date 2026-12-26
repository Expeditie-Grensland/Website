import { z } from "zod";
import {
  adminObjectError,
  idSchema,
  intField,
  requiredTextField,
} from "./common.js";

export const writingSchema = z.object(
  {
    id: idSchema,
    title: requiredTextField("Titel"),
    description: requiredTextField("Beschrijving"),
    text: requiredTextField("Tekst"),
    index: intField("Index"),
  },
  { error: adminObjectError }
);
