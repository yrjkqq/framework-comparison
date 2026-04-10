import baseConfig from './index.js'

/** @type {import('eslint').Linter.Config[]} */
export default [
  ...baseConfig,
  {
    settings: {
      next: {
        rootDir: '.',
      },
    },
  },
]
