/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    project: ['./apps/api/tsconfig.json', './apps/web/tsconfig.json', './packages/shared/tsconfig.json'],
    tsconfigRootDir: __dirname,
  },
  plugins: ['@typescript-eslint', 'import'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/strict',
    'plugin:@typescript-eslint/recommended-requiring-type-checking',
    'plugin:import/recommended',
    'plugin:import/typescript',
    'prettier',
  ],
  rules: {
    // No console in production code
    'no-console': ['error', { allow: ['warn', 'error'] }],

    // Enforce design token usage — block hardcoded hex/rgb in JSX style props
    'no-restricted-syntax': [
      'error',
      {
        selector: 'JSXAttribute[name.name="style"] > JSXExpressionContainer',
        message: 'Avoid inline style props. Use Tailwind CSS utility classes with design tokens instead.',
      },
      {
        selector: 'Literal[value=/^#([0-9a-fA-F]{3}){1,2}$/]',
        message: 'Hardcoded hex colors are banned. Use CSS custom property tokens (e.g. hsl(var(--primary))).',
      },
      {
        selector: 'Literal[value=/^rgb\\(/]',
        message: 'Hardcoded rgb() colors are banned. Use CSS custom property tokens.',
      },
    ],

    // TypeScript strict rules
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-floating-promises': 'error',
    '@typescript-eslint/no-misused-promises': 'error',
    '@typescript-eslint/await-thenable': 'error',
    '@typescript-eslint/no-unnecessary-type-assertion': 'error',
    '@typescript-eslint/prefer-nullish-coalescing': 'error',
    '@typescript-eslint/prefer-optional-chain': 'error',

    // Import order
    'import/order': [
      'error',
      {
        groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
        'newlines-between': 'always',
        alphabetize: { order: 'asc', caseInsensitive: true },
      },
    ],
    'import/no-duplicates': 'error',
  },
  overrides: [
    {
      files: ['**/*.test.ts', '**/*.spec.ts', '**/*.test.tsx'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        'no-console': 'off',
      },
    },
  ],
  ignorePatterns: ['node_modules/', 'dist/', '.next/', 'coverage/', '*.js', '!.eslintrc.js'],
};
