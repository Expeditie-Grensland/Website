import { z } from "zod";
import { allValues } from "../../db/enums.js";
import { personTeamTexts, personTypeTexts } from "../../db/person.js";
import {
  adminObjectError,
  formatFieldLabel,
  formatNestedFieldLabel,
  optionalTextField,
  personIdSchema,
  requiredTextField,
} from "./common.js";

const requiredAddressField = (field: string) =>
  z
    .string({
      error: (issue) =>
        `${formatNestedFieldLabel("Adres", field, issue.path)} is verplicht`,
    })
    .nonempty({
      error: (issue) =>
        `${formatNestedFieldLabel("Adres", field, issue.path)} is verplicht`,
    });

export const personSchema = z.object(
  {
    id: personIdSchema,

    first_name: requiredTextField("Voornaam"),
    last_name: requiredTextField("Achternaam"),
    sorting_name: requiredTextField("Sorteernaam"),
    initials: requiredTextField("Initialen"),

    type: z.enum(personTypeTexts[allValues], {
      error: "Kies een geldig type (Admin, Lid, Voormalig lid of Gast)",
    }),
    team: z
      .enum([...personTeamTexts[allValues], "-"], {
        error: "Kies een geldig team (Blauw, Rood, Groen of Geen)",
      })
      .transform((val) => (val === "-" ? null : val)),

    email: optionalTextField("E-mailadres"),
    password: optionalTextField("Wachtwoord").transform(
      (pw) => pw || undefined
    ),

    addresses: z
      .object(
        {
          id: z.array(
            z.union(
              [
                z.literal("").transform(() => undefined),
                z.coerce.number().int(),
              ],
              {
                error: (issue) =>
                  `${formatFieldLabel("Adres", issue.path)} heeft een ongeldig ID`,
              }
            ),
            { error: "Ongeldige adresgegevens" }
          ),
          name: z.array(
            z
              .string({
                error: (issue) =>
                  `${formatNestedFieldLabel("Adres", "naam", issue.path)} moet tekst zijn`,
              })
              .optional(),
            { error: "Ongeldige adresgegevens" }
          ),
          line_1: z.array(requiredAddressField("adresregel 1"), {
            error: "Ongeldige adresgegevens",
          }),
          line_2: z.array(requiredAddressField("adresregel 2"), {
            error: "Ongeldige adresgegevens",
          }),
          country: z.array(requiredAddressField("land"), {
            error: "Ongeldige adresgegevens",
          }),
        },
        { error: "Ongeldige adresgegevens" }
      )
      .default({
        id: [],
        name: [],
        line_1: [],
        line_2: [],
        country: [],
      })
      .refine(
        (obj) =>
          obj.id.length === obj.name.length &&
          obj.id.length === obj.line_1.length &&
          obj.id.length === obj.line_2.length &&
          obj.id.length === obj.country.length,
        { error: "De adresgegevens zijn niet compleet" }
      )
      .transform((obj) =>
        obj.id.map((id, idx) => ({
          id,
          name: obj.name[idx],
          line_1: obj.line_1[idx],
          line_2: obj.line_2[idx],
          country: obj.country[idx],
        }))
      ),
  },
  { error: adminObjectError }
);
