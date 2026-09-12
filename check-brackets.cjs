const fs = require('fs')
const text = fs.readFileSync('d:\\Project\\dsh-mindgraph\\tests\\host-api.spec.ts', 'utf8')
const lines = text.split('\n')
const stack = []
const pairs = { ')': '(', ']': '[', '}': '{' }
const opens = new Set(['(', '[', '{'])
let inStr = false
let strCh = ''
let esc = false
let lineC = 0
for (let li = 0; li < lines.length; li++) {
  const line = lines[li]
  lineC = li + 1
  for (let ci = 0; ci < line.length; ci++) {
    const ch = line[ci]
    if (esc) { esc = false; continue }
    if (inStr) {
      if (ch === '\\') { esc = true; continue }
      if (ch === strCh) inStr = false
      continue
    }
    if (ch === '"' || ch === "'") { inStr = true; strCh = ch; continue }
    if (ch === '`') continue // template literal content skipped roughly
    if (opens.has(ch)) { stack.push(lineC); continue }
    if (pairs[ch]) {
      if (stack.length === 0) { console.log(`UNMATCHED close ${ch} at line ${lineC} col ${ci + 1}`); continue }
      stack.pop()
    }
  }
}
console.log('remaining stack depth:', stack.length)
while (stack.length > 0) console.log('unclosed from line:', stack.pop())