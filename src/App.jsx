import Editor from '@monaco-editor/react';
import { useRef, useState } from 'react';
import MenuBar from './components/MenuBar.jsx';
import { Layout } from './components/Layout.jsx';
import monacoTheme from './monaco-theme.json';
import Terminal from './components/Terminal.jsx';
import { runPython } from './lib/skulptRunner.js';

const editorOptions = {
  automaticLayout: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  fontSize: 14,
  wordWrap: 'on',
};

function App() {
  const [code, setCode] = useState(`name = input('Name: ')
print('Hello, ' + name + '!')`);
  const [isRunning, setIsRunning] = useState(false);
  const terminalRef = useRef(null);

  const handleRun = async () => {
    if (isRunning || !terminalRef.current) {
      return;
    }

    setIsRunning(true);
    terminalRef.current.clear();

    try {
      await runPython(code, terminalRef.current);
    } catch (error) {
      terminalRef.current.writeln('');
      terminalRef.current.writeln(`[error] ${error?.message || error}`);
    } finally {
      setIsRunning(false);
      terminalRef.current.focus();
    }
  };

  return (
    <div className="app-shell">
      <MenuBar onRun={handleRun} isRunning={isRunning} />
      <Layout
        top={(
          <Editor
            height="100%"
            width="100%"
            language="python"
            value={code}
            onChange={(value) => setCode(value ?? '')}
            options={editorOptions}
            beforeMount={(monaco) => {
              monaco.editor.defineTheme('koda-theme', monacoTheme);
            }}
            theme="koda-theme"
            className="app-editor"
          />
        )}
        bottom={<Terminal ref={terminalRef} />}
      />
    </div>
  );
}

export default App;