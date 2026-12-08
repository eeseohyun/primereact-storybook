import { Component, createElement, type ComponentType, type ReactNode } from 'react';
import * as React from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import { createRoot } from 'react-dom/client';
import { PrimeReactProvider } from '@primereact/ui/config';
import * as config from '@primereact/ui/config';
import * as dataTable from '@primereact/ui/datatable';
import * as themes from '@primeuix/themes';
import * as aura from '@primeuix/themes/aura';
import type { PlaygroundRun } from './protocol';

const packages = new Map<string, object>([
  ['react', React],
  ['react/jsx-runtime', jsxRuntime],
  ['@primereact/ui/config', config],
  ['@primereact/ui/datatable', dataTable],
  ['@primeuix/themes', themes],
  ['@primeuix/themes/aura', aura],
]);

type Args = Record<string, unknown>;
type Story = { args?: Args; render?: ComponentType<Args> };
type Meta = Story & { component?: ComponentType<Args> };

function renderExample(run: PlaygroundRun) {
  const loaded = new Map<string, unknown>();
  function requirePackage(name: string): unknown {
    const bundled = packages.get(name);
    if (bundled) return { __esModule: true, ...bundled };
    if (loaded.has(name)) return loaded.get(name);

    const code = Object.hasOwn(run.modules, name) ? run.modules[name] : undefined;
    if (!code) throw new Error('이 예제에서 사용할 수 없는 import입니다: ' + name);
    const module = { exports: {} };
    const execute = new Function('module', 'exports', 'require', code);
    execute(module, module.exports, requirePackage);
    loaded.set(name, module.exports);
    return module.exports;
  }

  const source = requirePackage('./story') as Record<string, Story> & { default: Meta };
  const theme = requirePackage('./theme') as typeof import('../theme');
  const meta = source.default;
  const story = source[run.exportName];
  if (!story) throw new Error('선택한 스토리의 export를 찾을 수 없습니다: ' + run.exportName);
  const Render = story.render ?? meta.render ?? meta.component;
  if (!Render) throw new Error('렌더링할 컴포넌트가 없습니다.');

  return (
    <PrimeReactProvider theme={theme.default}>
      <main className="catalog">{createElement(Render, { ...meta.args, ...story.args })}</main>
    </PrimeReactProvider>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p role="alert" style={{ padding: 16, fontFamily: 'system-ui', whiteSpace: 'pre-wrap' }}>
      {message}
    </p>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { message: string }> {
  state = { message: '' };

  static getDerivedStateFromError(error: unknown) {
    return { message: error instanceof Error ? error.message : String(error) };
  }

  render() {
    return this.state.message ? <ErrorMessage message={this.state.message} /> : this.props.children;
  }
}

const root = createRoot(document.getElementById('root')!);
let revision = 0;
window.addEventListener('message', (event: MessageEvent<PlaygroundRun>) => {
  if (event.source !== window.parent || event.data?.kind !== 'prime-playground-run') return;
  try {
    root.render(<ErrorBoundary key={++revision}>{renderExample(event.data)}</ErrorBoundary>);
  } catch (error) {
    root.render(<ErrorMessage message={error instanceof Error ? error.message : String(error)} />);
  }
});
