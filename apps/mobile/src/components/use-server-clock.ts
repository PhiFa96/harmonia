import { useEffect, useState } from 'react';

/** Uhrzeit des Servers (ms): ab der letzten Antwort mit der Uhr des Geräts weitergezählt */
export function useServerClock(serverNow: number, running: boolean): number {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const start = performance.now();
    setNow(serverNow);
    if (!running) return;
    const timer = setInterval(() => {
      setNow(serverNow + performance.now() - start);
    }, 250);
    return () => {
      clearInterval(timer);
    };
  }, [running, serverNow]);
  return now;
}
