import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout, argv, exit } from 'node:process'

let name = argv.slice(2).join('-').trim()

if (!name) {
  const prompt = createInterface({ input: stdin, output: stdout })
  name = (await prompt.question('Migration name: ')).trim().replace(/\s+/g, '-')
  prompt.close()
}

if (!/^[A-Za-z0-9_-]+$/.test(name)) {
  console.error('Enter a migration name such as add-starting-buildings.')
  exit(1)
}

const child = spawn(
  'npx',
  ['node-pg-migrate', 'create', name, '--migration-file-language', 'sql'],
  { stdio: 'inherit' },
)

child.on('exit', (code) => exit(code ?? 1))
