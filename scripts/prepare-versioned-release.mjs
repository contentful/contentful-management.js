import { execFileSync } from 'node:child_process'

// Rollup inlines package.json's version, so rebuild after @semantic-release/npm writes it.
// Keep this plugin after @semantic-release/npm.

export function prepare(_, { cwd, env }) {
  for (const script of ['build', 'test:version']) {
    execFileSync('npm', ['run', script], { cwd, env, stdio: 'inherit' })
  }
}
