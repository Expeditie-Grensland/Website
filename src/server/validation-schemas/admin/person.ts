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

export const personSchema = z
  .object(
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

      address_id: z
        .array(
          z.union(
            [z.literal("").transform(() => undefined), z.coerce.number().int()],
            {
              error: (issue) =>
                `${formatFieldLabel("Adres", issue.path)} heeft een ongeldig ID`,
            }
          ),
          { error: "Ongeldige adresgegevens" }
        )
        .default([]),
      address_name: z
        .array(
          z
            .string({
              error: (issue) =>
                `${formatNestedFieldLabel("Adres", "naam", issue.path)} moet tekst zijn`,
            })
            .optional(),
          { error: "Ongeldige adresgegevens" }
        )
        .default([]),
      address_line_1: z
        .array(requiredAddressField("adresregel 1"), {
          error: "Ongeldige adresgegevens",
        })
        .default([]),
      address_line_2: z
        .array(requiredAddressField("adresregel 2"), {
          error: "Ongeldige adresgegevens",
        })
        .default([]),
      address_country: z
        .array(requiredAddressField("land"), {
          error: "Ongeldige adresgegevens",
        })
        .default([]),
    },
    { error: adminObjectError }
  )
  .refine(
    ({
      address_id,
      address_name,
      address_line_1,
      address_line_2,
      address_country,
    }) =>
      address_id.length === address_name.length &&
      address_id.length === address_line_1.length &&
      address_id.length === address_line_2.length &&
      address_id.length === address_country.length,
    { error: "De adresgegevens zijn niet compleet" }
  )
  .transform(
    ({
      address_id,
      address_name,
      address_line_1,
      address_line_2,
      address_country,
      ...person
    }) => ({
      ...person,
      addresses: address_id.map((id, idx) => ({
        id,
        name: address_name[idx],
        line_1: address_line_1[idx],
        line_2: address_line_2[idx],
        country: address_country[idx],
      })),
    })
  );
