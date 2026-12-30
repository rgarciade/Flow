#!/usr/bin/env node
// Runs the base branch and the current code side by side and compares screens and API responses.
// See ../SKILL.md for the two input files.
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const DEVICES = {
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  desktop: { viewport: { width: 1440, height: 900 } },
}
const START_TIMEOUT_MS = 120_000
const REQUEST_TIMEOUT_MS = 30_000
const PARALLEL_SHOTS = 4
const MAX_DIFF_LINES = 120
const MAX_LINE_LENGTH = 300
const OWN_TOOLS = '.flow/work/tools' // where ../SKILL.md installs Playwright when the project does not have it
const BUNDLER_CACHES = ['.vite', '.vitest', '.cache']
const SECRET_WORD = 'token|passw|pwd|secret|authorization|cookie|jwt|credential|api[-_]?key|private[-_]?key|session[-_]?id'
const SECRET_KEY = new RegExp(SECRET_WORD, 'i')
// Bounded, or a long run of letters makes it quadratic
const SECRET_PAIR = new RegExp(`((?:${SECRET_WORD})[\\w-]{0,40}"?\\s{0,5}[=:]\\s{0,5}"?(?:(?:Bearer|Basic|Token)\\s+)?)[^\\s"&,;<]+`, 'gi')
const JWT = /\beyJ[\w-]+\.[\w-]+\.[\w-]*/g

const { values: args } = parseArgs({
  options: {
    base: { type: 'string' },
    cases: { type: 'string' },
    out: { type: 'string' },
    config: { type: 'string', default: 'docs/agents/before-after.mjs' },
    labels: { type: 'string', default: 'Before,After,No change' },
    check: { type: 'boolean', default: false },
  },
})
if (!args.check && (!args.base || !args.cases || !args.out)) {
  fail('usage: before-after.mjs --base <ref> --cases <file> --out <dir> [--config <file>] [--labels <before,after,no change>]\n       before-after.mjs --check   is Playwright ready for screenshots?')
}

const repo = git('rev-parse', '--show-toplevel').trim()
const out = args.out && resolve(args.out)
const [BEFORE, AFTER, NO_CHANGE] = args.labels.split(',').map(label => label.trim())
const cleanups = []

function fail(message) {
  console.error(message)
  process.exit(1)
}

function git(...params) {
  return execFileSync('git', params, { encoding: 'utf8', maxBuffer: 1 << 30 })
}

/** The browser, from the project or from flow's own folder; undefined, with the reason, when there is none. */
async function openBrowser(from) {
  let problem = 'NO PLAYWRIGHT: screenshots need it.'
  for (const dir of [from, repo, join(repo, OWN_TOOLS)]) {
    const require = createRequire(join(dir, 'noop.js'))
    for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
      let chromium
      try {
        ;({ chromium } = require(name))
      } catch (error) {
        if (error.code !== 'MODULE_NOT_FOUND') throw error
        continue
      }
      try {
        const browser = await chromium.launch()
        cleanups.push(() => browser.close())
        return browser
      } catch (error) {
        if (!/Executable doesn't exist|playwright install/.test(error.message)) throw error
        problem = `NO BROWSER: Playwright is in ${relative(repo, dir) || 'the project'}, but its Chromium is not installed.`
        break
      }
    }
  }
  console.error(`${problem} See step 3 of the skill.`)
  return undefined
}

/** Copies the base commit to a temp folder: no worktree, and the checkout is not touched. */
function copyBase(commit, prepare) {
  const dir = mkdtempSync(join(tmpdir(), 'flow-before-after-'))
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }))
  const archive = execFileSync('git', ['-C', repo, 'archive', commit], { maxBuffer: 1 << 30 })
  execFileSync('tar', ['-x', '-C', dir], { input: archive })
  linkUntracked(repo, dir, !prepare)
  return dir
}

/** Links what git does not carry: .env files and, unless they are installed apart, node_modules. */
function linkUntracked(from, to, withModules, baseRoot = to, depth = 0) {
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const [source, target] = [join(from, entry.name), join(to, entry.name)]
    if (entry.name.startsWith('.env') && !existsSync(target)) symlinkSync(source, target)
    if (!entry.isDirectory()) continue
    if (entry.name === 'node_modules') {
      if (withModules) linkModules(source, target, repo, baseRoot)
    } else if (depth < 3 && entry.name !== '.git' && existsSync(target)) {
      linkUntracked(source, target, withModules, baseRoot, depth + 1)
    }
  }
}

/**
 * Entry by entry, so each server keeps its own bundler cache, and so the packages of a
 * monorepo point at the base copy: linked as they are, "before" would run the new code.
 */
function linkModules(source, target, root, baseRoot) {
  mkdirSync(target, { recursive: true })
  for (const name of readdirSync(source)) {
    if (BUNDLER_CACHES.includes(name)) continue
    const [from, to] = [join(source, name), join(target, name)]
    if (name.startsWith('@')) {
      linkModules(from, to, root, baseRoot)
      continue
    }
    const inRepo = existsSync(from) ? relative(realpathSync(root), realpathSync(from)) : ''
    const isWorkspace = inRepo && !inRepo.startsWith('..') && !inRepo.split(sep).includes('node_modules')
    symlinkSync(isWorkspace ? join(baseRoot, inRepo) : from, to)
  }
}

function freePort() {
  return new Promise((done, reject) => {
    const server = createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => done(port))
    })
  })
}

function runCommand(command, cwd, env = process.env) {
  execFileSync(command, { cwd, env, shell: true, stdio: 'pipe', maxBuffer: 1 << 28 })
}

async function serve(side, dir, config) {
  const port = await freePort()
  const cwd = join(dir, config.cwd ?? '.')
  const env = { ...process.env, PORT: String(port), BROWSER: 'none', ...config.env?.(side) }
  if (config.seed) runCommand(config.seed, cwd, env)
  const child = spawn(config.start.replaceAll('{port}', port), {
    cwd,
    env,
    shell: true,
    detached: true,
  })
  let log = ''
  let exited = false
  for (const stream of [child.stdout, child.stderr]) stream.on('data', data => (log = (log + data).slice(-2000)))
  child.once('exit', () => (exited = true))
  child.once('error', error => {
    log += error.message
    exited = true
  })
  cleanups.push(() => {
    try {
      process.kill(-child.pid)
    } catch {
      // already gone
    }
  })

  const url = `http://localhost:${port}`
  const deadline = Date.now() + START_TIMEOUT_MS
  while (!exited && Date.now() < deadline) {
    if (await fetch(url).then(() => true, () => false)) return url
    await new Promise(done => setTimeout(done, 250))
  }
  throw new Error(`The "${side}" server did not start:\n${log}`)
}

async function serveBase(commit, config) {
  const dir = copyBase(commit, config.prepare)
  if (config.prepare) runCommand(config.prepare, join(dir, config.cwd ?? '.'))
  return serve('before', dir, config)
}

const slug = name => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase()

async function openPage(browser, baseURL, config, shot, extra = {}) {
  const device = DEVICES[shot.device ?? 'mobile']
  if (!device) throw new Error(`Unknown device "${shot.device}": use mobile or desktop`)
  const viewport = shot.viewport ?? device.viewport
  const context = await browser.newContext({ ...device, viewport, baseURL, ...shot.context, ...extra })
  const page = await context.newPage()
  await config.setup?.(page)
  await shot.setup?.(page)
  return page
}

async function capture(browser, side, baseURL, config, shot) {
  const file = `${slug(shot.name)}-${side}.png`
  let page
  try {
    page = await openPage(browser, baseURL, config, shot)
    await page.goto(shot.path)
    // Apps that poll or hold a socket never go idle
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {})
    await shot.run?.(page)
    await page.waitForTimeout(500) // transitions
    await page.screenshot({ path: join(out, file) })
    return { file }
  } catch (error) {
    return { error: `${shot.name}: ${error.message.split('\n')[0]}` }
  } finally {
    await page?.context().close()
  }
}

async function record(browser, baseURL, config, steps) {
  const { viewport } = DEVICES.mobile
  const page = await openPage(browser, baseURL, config, {}, { recordVideo: { dir: out, size: viewport } })
  try {
    await steps(page)
    await page.waitForTimeout(800)
  } finally {
    await page.context().close()
  }
  const webm = join(out, 'video.webm')
  renameSync(await page.video().path(), webm)
  try {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', webm, '-pix_fmt', 'yuv420p', join(out, 'video.mp4')])
    rmSync(webm)
    return 'video.mp4'
  } catch {
    return 'video.webm' // no ffmpeg
  }
}

/** Every pair in one image, so reviewing them costs a single look. */
async function drawOverview(browser, rows) {
  const image = result =>
    result?.file
      ? `<img src="data:image/png;base64,${readFileSync(join(out, result.file)).toString('base64')}">`
      : '<i>-</i>'
  const escape = text => text.replace(/[&<]/g, char => (char === '&' ? '&amp;' : '&lt;'))
  const page = await browser.newPage({ viewport: { width: 1500, height: 400 } })
  await page.setContent(`<style>
    body { margin: 12px; font: 14px sans-serif; display: flex; flex-wrap: wrap; gap: 16px; width: max-content; max-width: 1476px }
    figure { margin: 0 } div { display: flex; gap: 6px } img { height: 460px; max-width: 700px; object-fit: contain; border: 1px solid #999 }
  </style>${rows
    .map(({ shot, before, after }) => `<figure><b>${escape(shot.name)}</b><div>${image(before)}${image(after)}</div></figure>`)
    .join('')}`)
  await page.screenshot({ path: join(out, 'overview.png'), fullPage: true })
}

/** Replaces values that change on every run and, unless told otherwise, those that must not be published. */
function mask(value, ignored, hide = true) {
  if (typeof value === 'string') return hide ? hideSecrets(value) : value
  if (Array.isArray(value)) return value.map(item => mask(item, ignored, hide))
  if (value === null || typeof value !== 'object') return value
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => {
      if (ignored.includes(key)) return [key, '<ignored>']
      const isSecret = SECRET_KEY.test(key) && item !== null && typeof item !== 'boolean'
      return [key, hide && isSecret ? '<hidden>' : mask(item, ignored, hide)]
    }),
  )
}

const hideSecrets = text => text.replace(JWT, '<hidden>').replace(SECRET_PAIR, '$1<hidden>')

async function send(baseURL, config, request, headers) {
  try {
    const response = await fetch(baseURL + request.path, {
      method: request.method ?? 'GET',
      headers: { ...(request.body && { 'content-type': 'application/json' }), ...headers, ...request.headers },
      body: request.body && JSON.stringify(request.body),
      redirect: 'manual',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    const type = response.headers.get('content-type') ?? ''
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.includes(0) || /^(image|audio|video|font)\/(?!svg)|pdf|zip|octet-stream/.test(type)) {
      const hash = createHash('sha256').update(bytes).digest('hex')
      const body = `${type || 'binary'}, ${bytes.length} bytes, sha256 ${hash.slice(0, 12)}`
      return { status: response.status, body, raw: hash }
    }
    const text = bytes.toString('utf8')
    const ignored = [...(config.ignore ?? []), ...(request.ignore ?? [])]
    let [body, raw] = [hideSecrets(text), text]
    try {
      const json = JSON.parse(text)
      body = JSON.stringify(mask(json, ignored), null, 2)
      raw = JSON.stringify(mask(json, ignored, false))
    } catch {
      // not JSON: compared as text
    }
    return { status: response.status, body, raw }
  } catch (error) {
    return { error: `${requestName(request)}: ${error.cause?.message ?? error.message}` }
  }
}

/** In order: a request may depend on the previous one. */
async function sendAll(side, baseURL, config, pairs) {
  if (!baseURL) return
  const headers = await config.headers?.(baseURL)
  for (const pair of pairs) {
    if (side === 'before' && pair.request.only === 'after') continue
    pair[side] = await send(baseURL, config, pair.request, headers)
  }
}

const requestName = ({ name, method = 'GET', path }) => hideSecrets(name ?? `${method} ${path}`)

/** The whole body with its changed lines marked when it is short; only the changes when it is long. */
function diffBodies(before, after) {
  const dir = mkdtempSync(join(tmpdir(), 'flow-diff-'))
  try {
    writeFileSync(join(dir, 'before'), before + '\n')
    writeFileSync(join(dir, 'after'), after + '\n')
    const context = Math.max(before.split('\n').length, after.split('\n').length) <= MAX_DIFF_LINES ? MAX_DIFF_LINES : 3
    const params = ['diff', '--no-index', '--no-color', '--no-ext-diff', `-U${context}`, 'before', 'after']
    const { stdout } = spawnSync('git', params, { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28 })
    return stdout.slice(stdout.indexOf('@@')).split('\n').slice(context === 3 ? 0 : 1).join('\n').trimEnd()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

/** A long text is cut in the PR; whoever reviews it gets the whole of it in a file. */
function fence(language, text, request, index) {
  const lines = text.split('\n')
  const hidden = lines.length - MAX_DIFF_LINES
  if (hidden > 0 || lines.some(line => line.length > MAX_LINE_LENGTH)) {
    const file = `${index + 1}-${slug(requestName(request)).slice(0, 80)}.${language}`
    writeFileSync(join(out, file), text + '\n')
    console.log(`CUT in the PR, read it whole in ${join(args.out, file)}`)
  }
  if (hidden > 0) lines.splice(MAX_DIFF_LINES, hidden, `… +${hidden}`)
  const short = lines.map(line => (line.length > MAX_LINE_LENGTH ? `${line.slice(0, MAX_LINE_LENGTH)}… +${line.length - MAX_LINE_LENGTH}` : line))
  return ['````' + language, ...short, '````'].join('\n')
}

function requestMarkdown({ request, before, after }, index) {
  const status = result => result?.status ?? '-'
  const title = `**\`${requestName(request)}\`** · ${BEFORE} ${status(before)} · ${AFTER} ${status(after)}`
  if (before?.body === undefined) return after.body ? `${title}\n\n${fence('json', after.body, request, index)}\n` : `${title}\n`
  if (after.body === undefined) return `${title}\n`
  if (before.body !== after.body) return `${title}\n\n${fence('diff', diffBodies(before.body, after.body), request, index)}\n`
  if (before.raw !== after.raw) {
    console.log(`HIDDEN values differ in ${requestName(request)}: check that nothing but a secret changed`)
    return `${title} · \`<hidden>\` ≠\n`
  }
  return before.status === after.status ? `${title} · ${NO_CHANGE}\n` : `${title}\n`
}

function shotsMarkdown(rows) {
  const cell = (result, label) => (result?.file ? `![${label}](./${result.file})` : '-')
  const lines = [`| | ${BEFORE} | ${AFTER} |`, '|---|---|---|']
  for (const { shot, before, after } of rows) {
    const name = shot.name.replaceAll('|', '\\|')
    lines.push(`| ${name} | ${cell(before, `${name}, ${BEFORE}`)} | ${cell(after, `${name}, ${AFTER}`)} |`)
  }
  return lines.join('\n') + '\n'
}

async function takeShots(browser, urls, config, rows, video) {
  const jobs = rows.flatMap(row => [
    ...(row.shot.only === 'after' || !urls.before ? [] : [async () => (row.before = await capture(browser, 'before', urls.before, config, row.shot))]),
    async () => (row.after = await capture(browser, 'after', urls.after, config, row.shot)),
  ])
  await Promise.all(
    Array.from({ length: PARALLEL_SHOTS }, async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) await job()
    }),
  )
  const videoFile = video && (await record(browser, urls.after, config, video).catch(error => {
    console.error(`FAILED video: ${error.message.split('\n')[0]}`)
    process.exitCode = 1
  }))
  if (rows.length) await drawOverview(browser, rows)
  const files = rows.flatMap(({ before, after }) => [before?.file, after?.file]).concat(videoFile)
  writeFileSync(join(out, 'attachments.txt'), files.filter(Boolean).map(file => `./${file}\n`).join(''))
}

const load = file => import(pathToFileURL(resolve(file)).href)

async function main() {
  if (args.check) {
    const cwd = existsSync(args.config) ? (await load(args.config)).default.cwd : undefined
    if (await openBrowser(join(repo, cwd ?? '.'))) console.log('Playwright and its browser are ready.')
    else process.exitCode = 1
    return
  }
  const config = (await load(args.config)).default
  const { shots = [], requests = [], video } = await load(args.cases)
  if (new Set(shots.map(shot => slug(shot.name))).size < shots.length) throw new Error('Two shots have the same name.')
  if (!config.env) {
    // Both versions read the .env files of the checkout, which may point at real data
    throw new Error(`Set "env" in ${args.config}: it must override every URL and key of .env that reaches real data (env: () => ({}) if none does).`)
  }
  const mergeBase = git('merge-base', args.base, 'HEAD').trim() // a wrong base stops here
  const browser = (shots.length || video) && (await openBrowser(join(repo, config.cwd ?? '.')))
  const noShots = !browser && (shots.length || video)
  if (noShots) {
    process.exitCode = 1
    if (!requests.length) return
  }

  mkdirSync(out, { recursive: true })
  const comparesBefore = [...(browser ? shots : []), ...requests].some(item => item.only !== 'after')
  // Settled, not all: a server still starting when the other fails must be known to be stopped
  const servers = await Promise.allSettled([comparesBefore ? serveBase(mergeBase, config) : undefined, serve('after', repo, config)])
  const [before, after] = servers.map(server => server.value)
  if (servers[1].status === 'rejected') throw servers[1].reason
  if (servers[0].status === 'rejected') {
    console.error(`FAILED before, everything on that side is a dash: ${servers[0].reason.message}`)
    process.exitCode = 1
  }
  const rows = (browser ? shots : []).map(shot => ({ shot }))
  const pairs = requests.map(request => ({ request }))
  await Promise.all([sendAll('before', before, config, pairs), sendAll('after', after, config, pairs)])
  const sections = pairs.map(requestMarkdown)
  const write = () => writeFileSync(join(out, 'before-after.md'), sections.join('\n'))
  write()
  if (browser) await takeShots(browser, { before, after }, config, rows, video)
  if (rows.length) sections.push(shotsMarkdown(rows))
  write()

  const results = [...rows, ...pairs]
  for (const row of results) for (const side of ['before', 'after']) if (row[side]?.error) console.error(`FAILED ${side}: ${row[side].error}`)
  console.log(`${rows.length} shots, ${pairs.length} requests${browser && video ? ', 1 video' : ''} in ${args.out}`)
  if (results.some(row => row.after.error)) process.exitCode = 1
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, () => cleanUp().finally(() => process.exit(1)))

async function cleanUp() {
  for (const step of cleanups.splice(0).reverse()) await step()
}

try {
  await main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await cleanUp()
}
