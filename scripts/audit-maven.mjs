import { readFile } from 'node:fs/promises'

const file = process.argv[2] ?? 'backend/target/runtime-dependencies.txt'
const content = await readFile(file, 'utf8')
const queries = content.split(/\r?\n/).flatMap((line) => {
  const match = line.match(/^\s+([^:\s]+):([^:\s]+):jar:([^:\s]+):(compile|runtime)\b/)
  return match ? [{
    package: { ecosystem: 'Maven', name: match[1] + ':' + match[2] },
    version: match[3],
  }] : []
})

if (queries.length === 0) {
  throw new Error('Nenhuma dependência encontrada. Gere a lista com dependency:list antes da auditoria.')
}

// Only public dependency coordinates are sent; no source, credentials or client data.
const response = await fetch('https://api.osv.dev/v1/querybatch', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ queries }),
  signal: AbortSignal.timeout(30000),
})

if (!response.ok) throw new Error('Falha na consulta OSV: HTTP ' + response.status)
const report = await response.json()
if (!Array.isArray(report.results) || report.results.length !== queries.length) {
  throw new Error('Resposta OSV incompleta. Não é possível concluir a auditoria.')
}

const findings = report.results.flatMap((entry, index) =>
  (entry.vulns ?? []).map((vulnerability) => ({
    dependency: queries[index].package.name,
    version: queries[index].version,
    advisory: vulnerability.id,
  })),
)

console.log(JSON.stringify({
  checkedAt: new Date().toISOString(),
  source: 'OSV',
  runtimePackages: queries.length,
  findings,
}, null, 2))
if (findings.length > 0) process.exitCode = 1
