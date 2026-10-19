import { spawn } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
const root = fileURLToPath(new URL('../', import.meta.url))
let javaHome = process.env.JAVA_HOME
const local = join(root, 'work', 'java')
if (!javaHome && existsSync(local)) {
  const folder = readdirSync(local).find((name) => name.startsWith('jdk-'))
  if (folder) javaHome = join(local, folder)
}
const executable = javaHome ? join(javaHome, 'bin', process.platform === 'win32' ? 'java.exe' : 'java') : 'java'
const jar = join(root, 'backend', 'target', 'rota-pedido-0.0.1-SNAPSHOT.jar')
if (!existsSync(jar)) throw new Error('Compile o backend antes de executar os testes de navegador.')
const child = spawn(executable, ['-jar', jar], {
  cwd: join(root, 'backend'), stdio: 'inherit', windowsHide: true,
  env: { ...process.env, SERVER_ADDRESS: '127.0.0.1', DB_USERNAME: 'sa', SERVER_PORT: '18080', SPRING_PROFILES_ACTIVE: 'local',
    DB_URL: 'jdbc:h2:mem:e2e;DB_CLOSE_DELAY=-1', DB_PASSWORD: randomUUID() },
})
child.on('error', (error) => { console.error(error.message); process.exitCode = 1 })
child.on('exit', (code) => { process.exitCode = code ?? 1 })
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => { child.kill(); process.exit(0) })
