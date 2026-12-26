/** Empacota os scripts. Convenção: src/paginas/<página>.ts vira assets/<página>.js. */
import { readdirSync } from 'node:fs';
import { build } from 'esbuild';

const pasta = 'src/paginas';

await build({
  entryPoints: readdirSync(pasta).map(arquivo => `${pasta}/${arquivo}`),
  bundle: true,
  format: 'iife',
  target: 'es2021',
  charset: 'utf8',
  outdir: 'assets',
});
