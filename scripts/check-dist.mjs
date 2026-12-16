/**
 * Guard the published payload before `npm pack` / `npm publish`.
 *
 * A tarball built from a stale or renamed tree ships an artifact the profile
 * cannot load: the host entry missing entirely, or a browser bundle whose
 * module loader id still names the previous package. This check reads the
 * built files only — it never runs the plugin — and fails loud.
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(resolve(packageDir, 'package.json'), 'utf8'))

/** @type {string[]} */
const problems = []

/**
 * Require one published path to exist as a non-empty regular file.
 * @param {string} relative - package-relative path.
 * @returns {boolean} whether the file is present and non-empty.
 */
function requireFile(relative) {
  const path = resolve(packageDir, relative)
  if (!existsSync(path)) {
    problems.push(`${relative}: missing (run \`pnpm build\` before packing)`)
    return false
  }
  if (!statSync(path).isFile() || statSync(path).size === 0) {
    problems.push(`${relative}: not a non-empty file`)
    return false
  }
  return true
}

requireFile('lib/index.js')
requireFile('locale/en.json')
requireFile('icon.svg')
requireFile('cordis.patch.yml')

if (requireFile('lib/client.js')) {
  const client = readFileSync(resolve(packageDir, 'lib/client.js'), 'utf8')
  const expected = `id: ${JSON.stringify(manifest.name)}`
  if (!client.includes(expected)) {
    problems.push(
      `lib/client.js: module loader id does not name ${JSON.stringify(manifest.name)}; `
      + 'rebuild the client bundle so the registry row and the artifact agree',
    )
  }
  const host = readFileSync(resolve(packageDir, 'lib/index.js'), 'utf8')
  if (!/export\s*\{[^}]*\bapply\b/su.test(host) && !/\bapply\b/u.test(host)) {
    problems.push('lib/index.js: no `apply` export; the Loader cannot mount this host half')
  }
}

if (problems.length > 0) {
  console.error('check-dist: refusing to pack an unloadable plugin:')
  for (const problem of problems) console.error(`  ${problem}`)
  process.exit(1)
}

console.log(`check-dist: ${manifest.name}@${manifest.version} payload is complete`)
