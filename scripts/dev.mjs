/**
 * Dev loop for the MindGraph package.
 *
 * Spawns the two long-running processes the local UI needs, forwards their
 * interleaved output, and kills both on Ctrl+C:
 *
 *   1. DSH web dev server  — repo root  `node --import tsx/esm apps/cli/src/bin.ts web`
 *      (serves the browser UI, default http://127.0.0.1:3080)
 *   2. client bundle watch — tsdown --watch on `src/client`
 *      (rebuilds lib/client.js on source changes; the web server stat-polls
 *      the bundle and broadcasts a reload)
 *
 * Host-side changes (src/api.ts, src/board.ts, src/graph-ask.ts, ...) are NOT
 * covered: they need `tsc -b tsconfig.host.json` + a server restart.
 *
 * Before spawning, any stale process already listening on the dev port is
 * killed so a previous run (or a crashed one) never leaves the port busy.
 *
 * Usage: `npm run dev` (or `pnpm dev` from the repository root workspace)
 */

import { spawn, spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import process from 'node:process'

// realpath: this package is often opened through the `d:\Project\dsh-mindgraph`
// junction (→ S:\Program\DSH\packages\client\dsh-mindgraph). Pure path math
// would resolve `../../..` from the *junction* spelling to `D:\`, so resolve
// the real repo root before deriving paths.
const scriptDir = realpathSync(dirname(fileURLToPath(import.meta.url))) // ...\dsh-mindgraph\scripts
const pkgDir = resolve(scriptDir, '..')
const repoRoot = resolve(pkgDir, '..', '..', '..')

const WIN = process.platform === 'win32'

const children = []
let shuttingDown = false

/** Forward a child's stdio lines to our stdout/stderr with a [tag] prefix. */
function pipe(tag, child) {
  const prefix = `[${tag}] `
  const forward = (stream, out) => {
    stream?.on('data', (d) => {
      for (const line of String(d).split(/\r?\n/)) {
        if (line) out.write(prefix + line + '\n')
      }
    })
  }
  forward(child.stdout, process.stdout)
  forward(child.stderr, process.stderr)
}

/** Spawn one long-running process and register it for teardown. */
function start(tag, bin, args, cwd) {
  // On Windows, shell:true both fixes the .cmd resolution and kills the whole
  // tree on Ctrl+C only if we use the `/c` wrapper below; plain shell spawn
  // leaves orphans. Quote each arg so cmd never re-parses our paths.
  const child = WIN
    ? spawn(
        'cmd.exe',
        ['/c', bin, ...args.map((a) => (/\s/.test(a) ? `"${a}"` : a))],
        { cwd, env: { ...process.env, FORCE_COLOR: '1' }, stdio: ['ignore', 'pipe', 'pipe'] },
      )
    : spawn(bin, args, { cwd, env: { ...process.env, FORCE_COLOR: '1' }, stdio: ['ignore', 'pipe', 'pipe'] })
  children.push(child)
  child.on('exit', (code, signal) => {
    console.log(`[${tag}] exited (code=${code} signal=${signal})`)
    if (!shuttingDown) shutdown(1)
  })
  pipe(tag, child)
  return child
}

function shutdown(code) {
  if (shuttingDown) return
  shuttingDown = true
  // Windows: taskkill /T /F kills the child's whole process tree (cmd → node),
  // which plain child.kill() cannot reach — without it a Ctrl+C leaves the
  // dev server's port and the watch orphaned.
  for (const child of children) {
    if (child.pid === undefined) continue
    try {
      if (WIN) {
        spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
      } else {
        child.kill()
      }
    } catch {
      /* already gone */
    }
  }
  process.exit(code)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

// --- 0. reclaim the dev port ------------------------------------------------
// A leftover server from a previous `npm run dev` (or a manual run) would make
// the new one fail with EADDRINUSE. Find whatever listens on the port the web
// profile uses and kill it before spawning.
const DEV_PORT = 3080

/** Return PIDs of any listener on the dev port. */
function listenersOnPort(port) {
  const res = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-Command', `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique`],
    { encoding: 'utf8', timeout: 10_000 },
  )
  if (res.error) throw res.error
  return [...new Set(String(res.stdout).split(/\r?\n/).map((s) => s.trim()).filter(Boolean))]
}

/** Kill whatever holds the dev port, then wait until it is actually free. */
async function reclaimDevPort() {
  if (!WIN) return
  const pids = listenersOnPort(DEV_PORT)
  for (const pid of pids) {
    // taskkill /T /F: kill the whole tree (server → workers), not just the root.
    spawnSync('taskkill', ['/pid', pid, '/T', '/F'], { stdio: 'ignore', timeout: 10_000 })
    console.log(`[dsh-web] reclaimed dev port ${DEV_PORT} from pid ${pid}`)
  }
  if (pids.length === 0) return
  // The listener socket may linger briefly after the process dies.
  for (let i = 0; i < 40; i++) {
    if (listenersOnPort(DEV_PORT).length === 0) return
    await new Promise((r) => setTimeout(r, 250))
  }
  console.warn(`[dsh-web] dev port ${DEV_PORT} still busy after reclaim; server may fail to bind`)
}

await reclaimDevPort()

// --- 1. DSH web dev server ------------------------------------------------
start(
  'dsh-web',
  'node',
  ['--import', 'tsx/esm', resolve(repoRoot, 'apps/cli/src/bin.ts'), 'web', '--no-open'],
  repoRoot,
)

// --- 2. client bundle watch ------------------------------------------------
const tsdownBin = WIN
  ? resolve(repoRoot, 'node_modules', '.bin', 'tsdown.cmd')
  : resolve(repoRoot, 'node_modules', '.bin', 'tsdown')
start('client-watch', tsdownBin, ['--config', resolve(pkgDir, 'tsdown.config.ts'), '--watch'], pkgDir)