import Editor from '@monaco-editor/react';
import MenuBar from './components/MenuBar.jsx';
import { Layout } from './components/Layout.jsx';
import monacoTheme from './monaco-theme.json';
import Terminal from './components/Terminal.jsx';

const editorOptions = {
  automaticLayout: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  fontSize: 14,
  wordWrap: 'on',
};

function App() {
  return (
    <div className="app-shell">
      <MenuBar />
      <Layout
        top={(
          <Editor
            height="100%"
            width="100%"
            defaultLanguage="javascript"
            defaultValue={`function greet() {
  return 'Hello, World!';
}`}
            options={editorOptions}
            beforeMount={(monaco) => {
              monaco.editor.defineTheme('koda-theme', monacoTheme);
            }}
            theme="koda-theme"
            className="app-editor"
          />
        )}
        bottom={<Terminal />}
      />
    </div>
  );
}

export default App;