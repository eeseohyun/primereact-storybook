/// <reference types="vite/client" />
import { useEffect, useRef, useState } from 'react';
import { storyNameFromExport, toId } from 'storybook/internal/csf';
import ts from 'typescript';
import originalTheme from '../theme.ts?raw';
import catalogStyles from '../catalog.css?raw';
import type { PlaygroundRun } from './protocol';

const sources = import.meta.glob<string>('../**/*.stories.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const storiesByTitle = new Map(
  Object.values(sources).flatMap((code) => {
    const title = code.match(/\btitle\s*:\s*['"]([^'"]+)['"]/)?.[1];
    return title ? [[title, code] as const] : [];
  }),
);

type Files = { story: string; theme: string };
type Props = { id: string; title: string };

let runtime: Promise<string> | undefined;
function loadRuntime() {
  runtime ??= fetch('./playground/frame.js')
    .then((response) => {
      if (!response.ok) throw new Error('미리보기를 불러오지 못했습니다.');
      return response.text();
    })
    .catch((error: unknown) => {
      runtime = undefined;
      throw error;
    });
  return runtime;
}

function restore(key: string, fallback: Files): Files {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<Files> | null;
    if (typeof saved?.story === 'string' && typeof saved.theme === 'string') {
      return { story: saved.story, theme: saved.theme };
    }
  } catch {
    // Use the original example when browser storage is unavailable.
  }
  return fallback;
}

function findExport(code: string, title: string, id: string) {
  const source = ts.createSourceFile('Story.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  for (const statement of source.statements) {
    if (
      !ts.isVariableStatement(statement) ||
      !statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    )
      continue;
    for (const { name } of statement.declarationList.declarations) {
      if (ts.isIdentifier(name) && toId(title, storyNameFromExport(name.text)) === id) return name.text;
    }
  }
  throw new Error('이 스토리의 원본 export를 찾을 수 없습니다.');
}

function compile(source: string, fileName: string) {
  const result = ts.transpileModule(source, {
    fileName,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    reportDiagnostics: true,
  });
  const error = result.diagnostics?.find(({ category }) => category === ts.DiagnosticCategory.Error);
  if (error) {
    const line = error.file?.getLineAndCharacterOfPosition(error.start ?? 0).line ?? 0;
    throw new Error(
      fileName + ':' + (line + 1) + ' ' + ts.flattenDiagnosticMessageText(error.messageText, '\n'),
    );
  }
  return result.outputText;
}

function frameDocument(script: string) {
  const policy =
    "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src https: data: blob:; media-src data: blob:; base-uri 'none'; form-action 'none'";
  return (
    '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="' +
    policy +
    '"><style>' +
    catalogStyles +
    '</style></head><body><div id="root"></div><script>' +
    script.replace(/<\/script/gi, '<\\/script') +
    '</script></body></html>'
  );
}

export default function Playground({ id, title }: Props) {
  const original = { story: storiesByTitle.get(title) ?? '', theme: originalTheme };
  const key = 'primereact-storybook:playground:' + id;
  const [files, setFiles] = useState(() => restore(key, original));
  const [active, setActive] = useState<keyof Files>('story');
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const [html, setHtml] = useState('');
  const [run, setRun] = useState<PlaygroundRun>();
  const frame = useRef<HTMLIFrameElement>(null);

  function prepare(next: Files) {
    return {
      kind: 'prime-playground-run' as const,
      exportName: findExport(original.story, title, id),
      modules: {
        './story': compile(next.story, 'Story.tsx'),
        './theme': compile(next.theme, 'theme.ts'),
      },
    };
  }

  useEffect(() => {
    let current = true;
    loadRuntime()
      .then((script) => {
        if (current) setHtml(frameDocument(script));
      })
      .catch((error: Error) => {
        if (current) setMessage({ text: error.message, error: true });
      });
    return () => {
      current = false;
    };
  }, []);

  const send = () => {
    if (run) frame.current?.contentWindow?.postMessage(run, '*');
  };

  useEffect(send, [run]);

  function runCode(next: Files) {
    try {
      setRun(prepare(next));
      setMessage(undefined);
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : String(error), error: true });
    }
  }

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(files));
      setMessage({ text: '이 브라우저에 저장했습니다.' });
    } catch {
      setMessage({ text: '브라우저 저장소에 접근할 수 없습니다.', error: true });
    }
  }

  return (
    <section className="playground" aria-labelledby="playground-heading">
      <header className="playground-header">
        <h2 id="playground-heading">코드 Playground</h2>
        <p className="hint">
          스토리와 Aura 테마를 편집한 뒤 실행하세요. 저장본은 같은 브라우저에서 다시 열 수 있습니다.
        </p>
        <div className="toolbar">
          <button
            type="button"
            className="action primary"
            disabled={!html || !original.story}
            onClick={() => runCode(files)}
          >
            코드 실행
          </button>
          <button type="button" className="action" onClick={save}>
            브라우저에 저장
          </button>
          <button
            type="button"
            className="action"
            onClick={() => {
              setFiles(original);
              runCode(original);
            }}
          >
            원본 복원
          </button>
        </div>
        {message && (
          <p className={message.error ? 'error' : undefined} role={message.error ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}
      </header>
      <div className="playground-grid">
        <div className="playground-editor">
          <div className="playground-tabs" role="group" aria-label="편집 파일">
            <button type="button" aria-pressed={active === 'story'} onClick={() => setActive('story')}>
              Story.tsx
            </button>
            <button type="button" aria-pressed={active === 'theme'} onClick={() => setActive('theme')}>
              theme.ts
            </button>
          </div>
          <textarea
            aria-label={active === 'story' ? 'Story.tsx 코드' : 'theme.ts 코드'}
            spellCheck={false}
            value={files[active]}
            onChange={(event) => setFiles((previous) => ({ ...previous, [active]: event.target.value }))}
          />
        </div>
        <div className="playground-output">
          <h3>실행 미리보기</h3>
          {html && run ? (
            <iframe
              ref={frame}
              sandbox="allow-scripts"
              srcDoc={html}
              onLoad={send}
              title="커스텀 코드 미리보기"
            />
          ) : (
            <p className="hint">
              {html ? '코드 실행을 누르면 여기에 결과가 표시됩니다.' : '미리보기 준비 중…'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
