const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export const parseQuerystring = (str: string) => {
  const result: Record<string, string | string[]> = {};

  for (const [rawKey, value] of new URLSearchParams(str)) {
    const isArray = rawKey.endsWith("[]");
    const key = isArray ? rawKey.slice(0, -2) : rawKey;

    if (!key || FORBIDDEN_KEYS.has(key)) continue;

    const existing = Object.hasOwn(result, key) ? result[key] : undefined;

    if (isArray) {
      if (Array.isArray(existing)) existing.push(value);
      else if (typeof existing === "string") result[key] = [existing, value];
      else result[key] = [value];
    } else if (existing === undefined) {
      result[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      result[key] = [existing, value];
    }
  }

  return result;
};
