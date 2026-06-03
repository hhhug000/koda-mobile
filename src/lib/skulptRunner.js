import Sk from 'skulpt';

const runnerConfig = {
  __future__: Sk.python3,
  retainGlobals: false,
  inputfunTakesPrompt: true,
  execLimit: 30000,
  yieldLimit: 1000,
};

export async function runPython(code, terminal) {
  Sk.configure({
    ...runnerConfig,
    output: (text) => {
      terminal.write(text);
    },
    inputfun: (promptText) => {
      return terminal.readLine(promptText);
    },
  });

  await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, code, true));
}