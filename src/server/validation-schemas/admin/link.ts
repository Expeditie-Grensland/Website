import { z } from "zod";
import { adminObjectError, intField, requiredTextField } from "./common.js";

export const linkSchema = z.object(
  {
    title: requiredTextField("Titel"),
    description: requiredTextField("Beschrijving"),
    url: z
      .url({
        error: (issue) =>
          issue.input === undefined || issue.input === ""
            ? "URL is verplicht"
            : "URL moet een geldig webadres zijn (bijv. https://voorbeeld.nl)",
      })
      .nonempty("URL is verplicht"),
    index: intField("Index"),
  },
  { error: adminObjectError }
);
