import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import 'xterm/css/xterm.css';
import '../styles/terminal.scss';

const Terminal = forwardRef(function Terminal(_, ref) {
  const containerRef = useRef(null);
  const termRef = useRef(null);
  const fitRef = useRef(null);
  const inputStateRef = useRef({
    active: false,
    buffer: '',
    resolve: null,
  });

  const clearInputState = () => {
    inputStateRef.current.active = false;
    inputStateRef.current.buffer = '';
    inputStateRef.current.resolve = null;
  };

  useImperativeHandle(ref, () => ({
    write(text) {
      termRef.current?.write(String(text));
    },
    writeln(text = '') {
      termRef.current?.writeln(String(text));
    },
    clear() {
      termRef.current?.clear();
      clearInputState();
    },
    focus() {
      termRef.current?.focus();
    },
    readLine(promptText = '') {
      const term = termRef.current;

      if (!term) {
        return Promise.resolve('');
      }

      return new Promise((resolve) => {
        inputStateRef.current.active = true;
        inputStateRef.current.buffer = '';
        inputStateRef.current.resolve = resolve;

        if (promptText) {
          term.write(String(promptText));
        }

        term.focus();
      });
    },
  }), []);

  useEffect(() => {
    const term = new XTerm({ cols: 80, rows: 24 });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(containerRef.current);

    termRef.current = term;
    fitRef.current = fit;

    const disposableData = term.onData((data) => {
      const inputState = inputStateRef.current;

      if (!inputState.active) {
        return;
      }

      for (const char of data) {
        if (char === '\r' || char === '\n') {
          term.write('\r\n');
          const resolve = inputState.resolve;
          const value = inputState.buffer;
          clearInputState();
          resolve?.(value);
          continue;
        }

        if (char === '\u007F' || char === '\b') {
          if (inputState.buffer.length > 0) {
            inputState.buffer = inputState.buffer.slice(0, -1);
            term.write('\b \b');
          }
          continue;
        }

        if (char === '\u0003') {
          const resolve = inputState.resolve;
          clearInputState();
          term.write('^C\r\n');
          resolve?.('');
          continue;
        }

        inputState.buffer += char;
        term.write(char);
      }
    });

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
      disposableData.dispose();
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      term.dispose();
    };
  }, []);

  return <div className="terminal-root" ref={containerRef} />;
});

export default Terminal;
