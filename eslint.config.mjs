import tseslint from 'typescript-eslint';

export default [
  { ignores: ['**/coverage/**', '**/.next/**', '**/next-env.d.ts'] },
  ...tseslint.configs.strict,
];
