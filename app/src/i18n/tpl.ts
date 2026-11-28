/** Rellena una plantilla con {marcas}: tpl("hasta ${n} al día", { n: 30 }) → "hasta $30 al día". */
export function tpl(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
