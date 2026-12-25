import { globSync } from 'node:fs';

/** Every HTML page the site builds, found on disk so a new one is never missed. */
export const SHELLS: string[] = globSync('**/index.html', {
  exclude: (p) => /^(node_modules|dist|claude-arsenal|arsenal|tmp|\.claude)$/.test(p),
}).sort();
