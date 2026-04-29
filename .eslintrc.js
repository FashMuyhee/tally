module.exports = {
  extends: ['expo', 'prettier'],
  plugins: ['prettier'],
  rules: {
    'prettier/prettier': 'error',
    'react/no-unstable-nested-components': 'off',
    'import/no-unresolved': 'off',
    '@typescript-eslint/no-unused-vars': 'warn',
  },
};
