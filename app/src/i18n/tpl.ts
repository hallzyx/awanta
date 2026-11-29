/** Fills a {placeholder} template: tpl("up to ${n} a day", { n: 30 }) → "up to $30 a day". */
export function tpl(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
