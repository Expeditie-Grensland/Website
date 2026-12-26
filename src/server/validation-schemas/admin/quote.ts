import { z } from "zod";
import {
  adminObjectError,
  idSchema,
  localTimeSchema,
  localTimeTransformer,
  optionalFileReferenceField,
  requiredTextField,
  timeZoneSchema,
} from "./common.js";

export const quoteSchema = z
  .object(
    {
      id: idSchema,
      quote: requiredTextField("Citaat"),
      quotee: requiredTextField("Persoon"),
      context: requiredTextField("Context"),
      attachment_file: optionalFileReferenceField(
        "Bijlage",
        ["afbeelding", "video", "audio"],
        "citaat-voorbeeld"
      ),
      time_local: localTimeSchema,
      time_zone: timeZoneSchema,
    },
    { error: adminObjectError }
  )
  .transform(localTimeTransformer);
