#!/usr/bin/env node
import express from 'express';
import readline from 'readline';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 4444;

// Store connected clients for SSE
const clients = new Set();

// Basic ANSI strip regex
const ansiRegex = /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g;

app.use(express.static(path.join(__dirname, '../dist')));

app.get('/api/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  res.write('retry: 10000\n\n');

  clients.add(res);

  req.on('close', () => {
    clients.delete(res);
  });
});

app.listen(port, () => {
  console.log(`Nest UI Logger running at http://localhost:${port}`);
  console.log('Listening for logs on stdin...');
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

// Parse standard NestJS logs
function parseNestLog(line) {
  // Typical NestJS format: [Nest] 96253  - 06/26/2026, 8:51:29 AM     LOG [NestFactory] Starting Nest application...
  const regex = /\[Nest\]\s*(?<pid>\d+)\s*-\s*(?<date>\d{2}\/\d{2}\/\d{4},\s*\d{1,2}:\d{2}:\d{2}\s*[AP]M)\s*(?<level>[A-Z]+)\s*\[(?<context>[^\]]+)\]\s*(?<message>.*)/;
  const match = line.match(regex);
  if (match && match.groups) {
    return {
      pid: match.groups.pid,
      date: match.groups.date,
      level: match.groups.level.trim(),
      context: match.groups.context.trim(),
      message: match.groups.message.trim(),
      raw: line,
    };
  }
  return { raw: line, level: 'UNKNOWN' };
}

rl.on('line', (line) => {
  const cleanLine = line.replace(ansiRegex, '');
  const parsed = parseNestLog(cleanLine);
  
  // Forward to original stdout so piping doesn't swallow it completely if they want to see it
  process.stdout.write(line + '\n');
  
  // Broadcast to all SSE clients
  const payload = `data: ${JSON.stringify(parsed)}\n\n`;
  for (const client of clients) {
    client.write(payload);
  }
});
