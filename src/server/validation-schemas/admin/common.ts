import { z } from "zod";
import { getExpeditie } from "../../db/expeditie.js";
import { isValidTimeZone, parseISODateTimeStamp } from "../../helpers/time.js";

const getArrayIndex = (path?: readonly PropertyKey[]) => {
  const last = path?.at(-1);
  return typeof last === "number" ? last + 1 : undefined;
};

export const formatFieldLabel = (
  label: string,
  path?: readonly PropertyKey[]
) => {
  const index = getArrayIndex(path);
  return index !== undefined ? `${label} ${index}` : label;
};

export const formatNestedFieldLabel = (
  group: string,
  field: string,
  path?: readonly PropertyKey[]
) => {
  const index = getArrayIndex(path);
  return index !== undefined
    ? `${group} ${index}: ${field}`
    : `${group}: ${field}`;
};

export const adminObjectError = "Ongeldige formuliergegevens";

const fileNamePattern = "([a-z0-9]+-)*[a-z0-9]+";
export const fileNameRegex = new RegExp(`^${fileNamePattern}$`);

export type FileAttachmentSuffix =
  "afbeelding" | "video" | "audio" | "film-dash";

const formatSuffixList = (suffixes: readonly FileAttachmentSuffix[]) => {
  if (suffixes.length === 1) return `.${suffixes[0]}`;
  return `${suffixes
    .slice(0, -1)
    .map((s) => `.${s}`)
    .join(", ")} of .${suffixes.at(-1)}`;
};

const makeFileReferenceRegex = (suffixes: readonly FileAttachmentSuffix[]) =>
  new RegExp(`^${fileNamePattern}\\.[a-f0-9]{10}\\.(${suffixes.join("|")})$`);

const fileReferenceError = (
  name: string,
  suffixes: readonly FileAttachmentSuffix[],
  exampleBase: string
) => {
  const example = `${exampleBase}.a1b2c3d4e5.${suffixes[0]}`;
  if (suffixes.length === 1) {
    return `${name} moet een geldige bestandssleutel zijn (kleine letters, cijfers en streepjes, gevolgd door .hash.${suffixes[0]}, bijv. ${example})`;
  }
  return `${name} moet een geldige bestandssleutel zijn (kleine letters, cijfers en streepjes, gevolgd door .hash en ${formatSuffixList(suffixes)}, bijv. ${example})`;
};

export const optionalFileReferenceField = (
  label: string,
  suffixes: readonly FileAttachmentSuffix[],
  exampleBase = "naam"
) => {
  const regex = makeFileReferenceRegex(suffixes);
  return z
    .string({
      error: (issue) =>
        `${formatFieldLabel(label, issue.path)} moet tekst zijn`,
    })
    .refine((value) => value === "" || regex.test(value), {
      error: (issue) =>
        fileReferenceError(
          formatFieldLabel(label, issue.path),
          suffixes,
          exampleBase
        ),
    })
    .optional();
};

export const nestedRequiredFileReferenceField = (
  group: string,
  field: string,
  suffixes: readonly FileAttachmentSuffix[],
  exampleBase = "naam"
) => {
  const regex = makeFileReferenceRegex(suffixes);
  return z
    .string({
      error: (issue) =>
        `${formatNestedFieldLabel(group, field, issue.path)} is verplicht`,
    })
    .min(1, {
      abort: true,
      error: (issue) =>
        `${formatNestedFieldLabel(group, field, issue.path)} is verplicht`,
    })
    .regex(regex, {
      error: (issue) =>
        fileReferenceError(
          formatNestedFieldLabel(group, field, issue.path),
          suffixes,
          exampleBase
        ),
    });
};

export const textField = (label: string) =>
  z.string({
    error: (issue) => {
      const name = formatFieldLabel(label, issue.path);
      return issue.input === undefined
        ? `${name} is verplicht`
        : `${name} moet tekst zijn`;
    },
  });

export const requiredTextField = (label: string) =>
  textField(label).min(1, {
    abort: true,
    error: (issue) => `${formatFieldLabel(label, issue.path)} is verplicht`,
  });

export const optionalTextField = (label: string) =>
  z
    .string({
      error: (issue) =>
        `${formatFieldLabel(label, issue.path)} moet tekst zijn`,
    })
    .optional();

export const intField = (label: string) =>
  z.coerce
    .number({
      error: (issue) =>
        `${formatFieldLabel(label, issue.path)} moet een geheel getal zijn`,
    })
    .int({
      error: (issue) =>
        `${formatFieldLabel(label, issue.path)} moet een geheel getal zijn`,
    });

export const timeZoneSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined || issue.input === ""
        ? "Kies een tijdzone"
        : "De gekozen tijdzone is ongeldig",
  })
  .refine(isValidTimeZone, {
    error: "De gekozen tijdzone is ongeldig",
  });

export const localTimeSchema = z.iso.datetime({
  local: true,
  error: (issue) =>
    issue.input === undefined || issue.input === ""
      ? "Lokale tijd is verplicht"
      : "Lokale tijd moet een geldige datum en tijd zijn (bijv. 2024-07-01T12:30)",
});

export const idSchema = z
  .string({ error: "Id is verplicht" })
  .min(1, { abort: true, error: "Id is verplicht" })
  .regex(/^[a-z0-9-]+$/, {
    error: "Id mag alleen kleine letters, cijfers en streepjes (-) bevatten",
  });

export const personIdSchema = z
  .string({ error: "Id is verplicht" })
  .min(1, { abort: true, error: "Id is verplicht" })
  .regex(/^[a-z.]+$/, {
    error: "Id mag alleen kleine letters en punten (.) bevatten",
  });

export const checkboxSchema = z.preprocess(
  (value) => value === "on",
  z.boolean()
);

export const localTimeTransformer = <
  T extends { time_local: string; time_zone: string },
>({
  time_local,
  ...rest
}: T) => ({
  ...rest,
  time_stamp: parseISODateTimeStamp(time_local, rest.time_zone),
});

export const dateField = (label: string) =>
  z.iso
    .date({
      error: (issue) =>
        issue.input === undefined || issue.input === ""
          ? `${label} is verplicht`
          : `${label} moet een geldige datum zijn (JJJJ-MM-DD)`,
    })
    .transform((string) => new Date(string));

export const expeditieIdCheckSchema = z
  .string()
  .transform(getExpeditie)
  .nonoptional();
