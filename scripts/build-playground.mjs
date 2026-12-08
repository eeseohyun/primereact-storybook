import { build } from 'esbuild';

await build({
  entryPoints: ['src/playground/frame.tsx'],
  outfile: '.playground/frame.js',
  bundle: true,
  minify: true,
  format: 'iife',
  platform: 'browser',
  define: { 'process.env.NODE_ENV': '"production"' },
});
