import { z } from "zod";
import {
  adminObjectError,
  expeditieIdCheckSchema,
  formatFieldLabel,
  formatNestedFieldLabel,
  localTimeSchema,
  localTimeTransformer,
  nestedRequiredFileReferenceField,
  optionalTextField,
  requiredTextField,
  timeZoneSchema,
} from "./common.js";

export const storySchema = z
  .object(
    {
      segment_id: z.coerce
        .number({ error: "Kies een geldig segment" })
        .int("Kies een geldig segment"),
      time_local: localTimeSchema,
      time_zone: timeZoneSchema,
      title: requiredTextField("Titel"),
      text: optionalTextField("Tekst"),
      media_ids: z
        .array(
          z.union(
            [z.literal("").transform(() => undefined), z.coerce.number().int()],
            {
              error: (issue) =>
                `${formatFieldLabel("Media", issue.path)} heeft een ongeldig ID`,
            }
          ),
          { error: "Ongeldige mediagegevens" }
        )
        .default([]),
      media_files: z
        .array(
          nestedRequiredFileReferenceField(
            "Media",
            "bestandsnaam",
            ["afbeelding", "video"],
            "expeditie-verhaal"
          ),
          { error: "Ongeldige lijst met mediabestanden" }
        )
        .default([]),
      media_descriptions: z
        .array(
          z.string({
            error: (issue) =>
              `${formatNestedFieldLabel("Media", "beschrijving", issue.path)} moet tekst zijn`,
          }),
          { error: "Ongeldige lijst met mediabeschrijvingen" }
        )
        .default([]),
    },
    { error: adminObjectError }
  )
  .refine(
    ({ media_ids, media_files, media_descriptions }) =>
      media_ids.length === media_files.length &&
      media_files.length === media_descriptions.length,
    {
      error:
        "De mediagegevens zijn niet compleet (aantal bestanden en beschrijvingen komt niet overeen)",
      path: ["media_files"],
    }
  )
  .transform(localTimeTransformer)
  .transform(({ media_ids, media_files, media_descriptions, ...rest }) => ({
    ...rest,
    media: media_files.map((file, i) => ({
      id: media_ids[i],
      file,
      description: media_descriptions[i],
    })),
  }));

export const storyPrefixParamsSchema = z.object({
  expeditie: expeditieIdCheckSchema,
});
