/**
 * A/B-varianten: de shop in varianten testen in plaats van op smaak discussiëren (teamsessie dec 2026).
 *
 * Een bezoeker krijgt één keer per experiment willekeurig een variant (localStorage) of via de URL (?v=keuzehulp).
 * De variant gaat mee in elk meetpunt (`experiment`-param in src/track.ts), zodat GA4 per variant de trechter toont.
 * In productie kan dit ook via GTM/Optimize-achtige tooling of via Paylogic (vraag: kunnen varianten rouleren?).
 */
export type Experiment = 'start';
export const experiments: Record<Experiment, { name: string; variants: readonly string[]; hypothesis: string }> = {
  start: {
    name: 'Startscherm',
    variants: ['dag', 'keuzehulp'],
    hypothesis: 'Een keuzehulp vooraf ("Help me kiezen") verhoogt het aandeel bezoekers dat een ticket toevoegt, vooral bij eerste bezoekers. Tegenhypothese: direct dag kiezen is sneller voor terugkerende fans.',
  },
};

const KEY = 'shop_ab';
const read = (): Partial<Record<Experiment, string>> => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { return {}; } };
const write = (v: Partial<Record<Experiment, string>>) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* privé-modus: dan per sessie */ } };

export function variant(exp: Experiment): string {
  const def = experiments[exp];
  const fromUrl = new URLSearchParams(location.hash.split('?')[1] ?? location.search).get('v');
  if (fromUrl && def.variants.includes(fromUrl)) { setVariant(exp, fromUrl); return fromUrl; }
  const cur = read()[exp];
  if (cur && def.variants.includes(cur)) return cur;
  const pick = def.variants[Math.floor(Math.random() * def.variants.length)];
  setVariant(exp, pick);
  return pick;
}
export function setVariant(exp: Experiment, v: string) { write({ ...read(), [exp]: v }); }
export const allVariants = () => read();
