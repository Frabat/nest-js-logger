let count = 0;
const levels = ['LOG', 'WARN', 'ERROR', 'DEBUG', 'VERBOSE'];

console.log("Starting mock NestJS output stream...");

setInterval(() => {
  count++;
  const level = levels[Math.floor(Math.random() * levels.length)];
  
  const now = new Date();
  const dateStr = `${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getDate().toString().padStart(2, '0')}/${now.getFullYear()}, ${now.toLocaleTimeString('en-US')}`;
  
  const ansiGreen = '\x1b[32m';
  const ansiYellow = '\x1b[33m';
  const ansiRed = '\x1b[31m';
  const ansiCyan = '\x1b[36m';
  const ansiMagenta = '\x1b[35m';
  const ansiReset = '\x1b[0m';
  
  let color = ansiGreen;
  if (level === 'WARN') color = ansiYellow;
  if (level === 'ERROR') color = ansiRed;
  if (level === 'DEBUG') color = ansiMagenta;
  if (level === 'VERBOSE') color = ansiCyan;

  const msg = `${color}[Nest] 12345  - ${ansiReset}${dateStr}     ${color}${level}${ansiReset} ${ansiYellow}[MyContext]${ansiReset} ${color}This is mock message number ${count}${ansiReset}`;
  
  console.log(msg);
}, 1500);
