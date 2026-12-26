import { z } from "zod";
import { getPacklist } from "../../db/packlist.js";
import {
  adminObjectError,
  checkboxSchema,
  idSchema,
  intField,
  optionalTextField,
  requiredTextField,
} from "./common.js";

export const packlistSchema = z.object(
  {
    id: idSchema,
    name: requiredTextField("Naam"),
    default: checkboxSchema,
    position: intField("Positie"),
  },
  { error: adminObjectError }
);

export const packlistItemSchema = z.object(
  {
    name: requiredTextField("Naam"),
    description: optionalTextField("Beschrijving"),
    position: intField("Positie"),
  },
  { error: adminObjectError }
);

export const packlistIdCheckSchema = z
  .string()
  .transform(getPacklist)
  .nonoptional();

export const packlistPrefixParamsSchema = z.object({
  packlist: packlistIdCheckSchema,
});
