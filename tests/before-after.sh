#!/usr/bin/env bash
# before-after.mjs on throwaway repos. Screenshots are tested only when Playwright can be found.
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
script="$root/skills/flow-before-after/scripts/before-after.mjs"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
failures=0

check() {
  local name="$1"
  shift
  if "$@"; then echo "ok    $name"; else
    echo "FAIL  $name"
    failures=$((failures + 1))
  fi
}
fails() { ! "$@"; }
commit() { git add -A && git -c user.name=test -c user.email=test@example.com commit -qm "$1"; }
run() { node "$script" --base main --cases .flow/cases.mjs --out .flow/out >"$work/output" 2>&1; }
said() { grep -q -- "$1" "$work/output"; }
result_has() { grep -q -- "$1" .flow/out/before-after.md; }

new_repo() {
  mkdir -p "$work/$1/docs/agents" "$work/$1/.flow"
  cd "$work/$1" || exit 1
  git init -q -b main
  echo .flow >.gitignore
  echo "export default { start: 'node server.mjs', env: () => ({}) }" >docs/agents/before-after.mjs
}

server() {
  cat >server.mjs <<JS
import { createServer } from 'node:http'
const version = $1
createServer((request, response) => {
  const json = body => response.end(JSON.stringify(body))
  if (request.url === '/item') return json({ id: 1, version, token: 'LEAKED' + version })
  if (request.url === '/same') return json({ ok: true })
  if (request.url === '/image') {
    response.setHeader('content-type', 'image/png')
    return response.end(Buffer.from([137, 80, 0, version]))
  }
  response.end('<p>' + version + 'x'.repeat(90000) + '</p>')
}).listen(process.env.PORT)
JS
}

new_repo api
server 1
commit before
git switch -qc change
server 2
cat >.flow/cases.mjs <<'JS'
export const requests = ['/item', '/same', '/image', '/page'].map(path => ({ path }))
JS
check "compares an API" run
check "...marks what changed" result_has '^+  "version": 2'
check "...says what did not" result_has '/same.*No change'
check "...hides secrets" fails result_has LEAKED
check "...tells two images apart" result_has 'image/png, 4 bytes'
check "...cuts a very long line" test "$(wc -c <.flow/out/before-after.md)" -lt 5000

new_repo first-version
echo nothing >README.md
commit before
git switch -qc change
server 1
echo "export const requests = [{ path: '/same', only: 'after' }]" >.flow/cases.mjs
check "works when the base has no app yet" run
check "...and shows the new response" result_has '"ok": true'
echo "export const requests = [{ path: '/same' }]" >.flow/cases.mjs
check "says it when the base does not start" fails run
check "...and still shows the new side" result_has '"ok": true'

cat >.flow/cases.mjs <<'JS'
export const shots = [{ name: 'Page', path: '/page', only: 'after' }]
export const requests = [{ path: '/same', only: 'after' }]
JS
if NODE_PATH="${NODE_PATH:-}" node "$script" --check >/dev/null 2>&1; then
  check "takes screenshots" run
  check "...and saves them" test -s .flow/out/page-after.png
else
  echo "skip  takes screenshots (no Playwright here)"
fi
NODE_PATH='' run
check "without Playwright, says so" said "NO PLAYWRIGHT"
check "...and still compares the API" result_has '"ok": true'

echo "$failures failed"
((failures == 0))
