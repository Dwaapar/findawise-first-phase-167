import { spawn } from 'child_process';

// Run drizzle-kit push and automatically select "create table" for all prompts
const child = spawn('npx', ['drizzle-kit', 'push'], {
  stdio: ['pipe', 'inherit', 'inherit'],
  shell: true
});

// Send Enter key repeatedly to select default options (create table)
const sendEnter = () => {
  child.stdin.write('\n');
  setTimeout(sendEnter, 100);
};

setTimeout(sendEnter, 1000);

child.on('close', (code) => {
  console.log(`Database setup completed with exit code ${code}`);
  process.exit(code);
});