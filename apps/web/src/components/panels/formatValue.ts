/** Render a runtime value expanded by the interpreter (scalar, array, matrix
 *  row, or map entry) as compact display text. */
export function formatValue(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(formatValue).join(", ")}]`;
  if (v && typeof v === "object" && "key" in v && "value" in v) {
    return `${formatValue((v as { key: unknown }).key)}:${formatValue((v as { value: unknown }).value)}`;
  }
  return String(v);
}

/** Same, but caps long collections so one big vector can't swamp a call frame. */
export function formatValueShort(v: unknown, max = 12): string {
  if (Array.isArray(v)) {
    const shown = v.slice(0, max).map((e) => formatValueShort(e, max));
    if (v.length > max) shown.push(`…+${v.length - max}`);
    return `[${shown.join(", ")}]`;
  }
  return formatValue(v);
}
