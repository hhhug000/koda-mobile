import { useEffect, useRef } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import 'xterm/css/xterm.css';
import '../styles/terminal.scss';

export default function Terminal() {
  const containerRef = useRef(null);
  const termRef = useRef(null);
  const fitRef = useRef(null);

  useEffect(() => {
    const term = new XTerm({ cols: 80, rows: 24 });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(containerRef.current);
    term.writeln('Welcome to Koda terminal');
    term.writeln('Type something...');

    termRef.current = term;
    fitRef.current = fit;

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
        fit.fit();
      })
      : null;

    if (resizeObserver && containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // initial fit
    fit.fit();

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      term.dispose();
    };
  }, []);

  return <div className="terminal-root" ref={containerRef} />;
}
