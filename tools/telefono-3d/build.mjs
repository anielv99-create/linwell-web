// Compila el prototipo: node build.mjs  (necesita three@0.170.0 y esbuild en node_modules; no se suben al repo)
// Probado también resolviendo «three» a src/Three.js: no ahorra nada (534 KB frente a 518 KB), así que se usa el módulo normal.
import { build } from 'esbuild';
await build({
  entryPoints: ['main.js'], bundle: true, minify: true, format: 'esm', target: 'es2019', legalComments: 'eof',
  outfile: process.argv[2] || '../../assets/proto3d/telefono-3d.js'
});
