// client/eslint.config.js — só os TechLeads alteram.
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';

const fronteira = (modulo, outro) => ({
  files: [`src/modules/${modulo}/**`],
  rules: {
    'no-restricted-imports': ['error', { patterns: [
      { group: [`**/modules/${outro}`, `**/modules/${outro}/**`, `../${outro}`, `../${outro}/**`, `../../${outro}/**`, `../../../${outro}/**`], message: 'Não importes de outro módulo.' },
    ] }],
  },
});

export default [
  { ignores: ['dist/', 'node_modules/'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
    },
  },
  { files: ['vite.config.js', 'eslint.config.js'], languageOptions: { globals: { ...globals.node } } },
  fronteira('alojamento', 'estagios'),
  fronteira('estagios', 'alojamento'),
];
