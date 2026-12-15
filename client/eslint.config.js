// client/eslint.config.js — só os TechLeads alteram.
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

// Um módulo nunca importa de outro módulo (guião, secção 4.4).
const fronteira = (modulo, outro) => ({
  files: [`src/modules/${modulo}/**`],
  rules: {
    '@typescript-eslint/no-restricted-imports': ['error', { patterns: [
      { group: ['', '../', '../../', '../../../'].flatMap((up) => [`${up}${outro}`, `${up}${outro}/**`]).concat([`**/modules/${outro}`, `**/modules/${outro}/**`]), message: 'Não importes de outro módulo.' },
    ] }],
  },
});

export default [
  { ignores: ['dist/', 'node_modules/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 'latest', globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  { files: ['vite.config.ts', 'eslint.config.js'], languageOptions: { globals: { ...globals.node } } },
  fronteira('alojamento', 'estagios'),
  fronteira('estagios', 'alojamento'),
];
