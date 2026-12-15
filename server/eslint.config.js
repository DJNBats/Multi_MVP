// server/eslint.config.js — só os TechLeads alteram.
import js from '@eslint/js';
import globals from 'globals';

// Um módulo nunca importa de outro módulo nem escreve em users (guião, secção 4.4).
const fronteira = (modulo, outro) => ({
  files: [`src/modules/${modulo}/**`],
  rules: {
    'no-restricted-imports': ['error', { patterns: [
      { group: ['', '../', '../../', '../../../'].flatMap((up) => [`${up}${outro}`, `${up}${outro}/**`]).concat([`**/modules/${outro}`, `**/modules/${outro}/**`]), message: 'Não importes de outro módulo.' },
      { group: ['#core/users/user.model.js', '**/core/users/user.model.js'],
        message: 'Usa o users.service do núcleo; os módulos não escrevem em users.' },
    ] }],
  },
});

export default [
  { ignores: ['node_modules/', 'coverage/'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.node } },
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
  fronteira('alojamento', 'estagios'),
  fronteira('estagios', 'alojamento'),
];
