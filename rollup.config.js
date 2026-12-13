// import alias from '@rollup/plugin-alias';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import { terser } from 'rollup-plugin-terser';
import ts from 'rollup-plugin-ts';
import peerDepsExternal from 'rollup-plugin-peer-deps-external';
import pkg from './package.json';
// import path from 'path';

export default [
    // browser-friendly UMD build
    {
        input: 'src/index.ts',
        output: [
            {
                name: pkg.name,
                file: pkg.browser,
                format: 'umd',
            },
            {
                name: pkg.name,
                file: `dist/umd/${pkg.name}.umd.min.js`,
                format: 'umd',
                plugins: [terser()],
            },
        ],
        plugins: [
            // alias({
            //     entries: [
            //     { find: '@', replacement: path.resolve(__dirname, 'src') }
            //     ]
            // }),
            peerDepsExternal(),
            resolve({ browser: true, preferBuiltins: false, dedupe: ['ngraph.graph'] }),
            commonjs(),
            ts({
                tsconfig: './tsconfig.json',
                // transpileOnly avoids invoking full TS module resolution/type-checking which
                // can trigger `path.charCodeAt` errors in some plugin+TS-version combos.
                transpileOnly: true,
                hook: {
                    // Always rename declaration files to index.d.ts to avoid emitting two declaration files with identical contents
                    outputPath: (path, kind) => (kind === 'declaration' ? './dist/index.d.ts' : path),
                },
            }),
        ],
    },

    // CommonJS (for Node) and ES module (for bundlers) build.
    {
        input: 'src/index.ts',
        output: [
            { file: pkg.main, format: 'cjs', sourcemap: true, exports: 'named' },
            { file: pkg.module, format: 'es', sourcemap: true, exports: 'named' },
        ],
    plugins: [peerDepsExternal(), resolve({ browser: true, preferBuiltins: false, dedupe: ['ngraph.graph'] }), commonjs(), ts({ tsconfig: './tsconfig.json', transpileOnly: true })],
    },
];
