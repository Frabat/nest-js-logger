import { useEffect, useState, useRef } from 'react';
import './index.css';

interface LogEntry {
  pid?: string;
  date?: string;
  level: string;
  context?: string;
  message?: string;
  raw: string;
}

const levelColors: Record<string, string> = {
  LOG: 'var(--color-info)',
  WARN: 'var(--color-warn)',
  ERROR: 'var(--color-error)',
  DEBUG: 'var(--color-debug)',
  VERBOSE: 'var(--color-verbose)',
  UNKNOWN: 'var(--color-unknown)'
};

function App() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    // Determine SSE endpoint based on current environment
    const isDev = import.meta.env.DEV;
    const url = isDev ? 'http://localhost:4444/api/stream' : '/api/stream';
    
    const eventSource = new EventSource(url);
    
    eventSource.onmessage = (event) => {
      try {
        const log = JSON.parse(event.data);
        setLogs(prev => {
          // Keep only the last 1000 logs to prevent memory leaks
          const next = [...prev, log];
          if (next.length > 1000) return next.slice(next.length - 1000);
          return next;
        });
      } catch (e) {
        console.error('Failed to parse log', e);
      }
    };

    return () => eventSource.close();
  }, []);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const isBottom = scrollHeight - scrollTop - clientHeight < 50;
    setAutoScroll(isBottom);
  };

  return (
    <div className="app-container">
      <header className="header glass">
        <h1>Nest UI Logger</h1>
        <div className="controls">
          <label className="checkbox-label">
            <input 
              type="checkbox" 
              checked={autoScroll} 
              onChange={e => setAutoScroll(e.target.checked)} 
            />
            Auto-scroll
          </label>
          <button className="clear-btn" onClick={() => setLogs([])}>Clear</button>
        </div>
      </header>
      
      <main className="logs-container" ref={scrollRef} onScroll={handleScroll}>
        {logs.length === 0 ? (
          <div className="empty-state">Waiting for logs... run your app and pipe the output to nest-logger!</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className={`log-entry ${log.level.toLowerCase()}`}>
              <div className="log-meta">
                {log.date && <span className="log-date">{log.date}</span>}
                {log.pid && <span className="log-pid">[{log.pid}]</span>}
                <span className="log-level" style={{ backgroundColor: levelColors[log.level] || levelColors.UNKNOWN }}>
                  {log.level}
                </span>
                {log.context && <span className="log-context">[{log.context}]</span>}
              </div>
              <div className="log-message">
                {log.message || log.raw}
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default App;
