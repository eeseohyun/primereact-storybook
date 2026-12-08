import { lazy, Suspense, useState, type ReactNode } from 'react';
import type { Preview } from '@storybook/react-vite';
import { PrimeReactProvider } from '@primereact/ui/config';
import theme from '../src/theme';
import '../src/catalog.css';

const license = import.meta.env.VITE_PRIMEUI_LICENSE;
const Playground = lazy(() => import('../src/playground/Playground'));

function StoryCanvas({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="toolbar">
        <button type="button" className="action" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Playground 닫기' : '코드 편집'}
        </button>
      </div>
      {open ? (
        <Suspense fallback={<p role="status">편집기 불러오는 중…</p>}>
          <Playground id={id} title={title} />
        </Suspense>
      ) : (
        children
      )}
    </>
  );
}

const preview: Preview = {
  parameters: { layout: 'fullscreen', controls: { expanded: true }, docs: { codePanel: true } },
  decorators: [
    (Story, context) => (
      <PrimeReactProvider theme={theme} {...(license ? { license } : {})}>
        <main className="catalog">
          {context.viewMode === 'story' ? (
            <StoryCanvas key={context.id} id={context.id} title={context.title}>
              <Story />
            </StoryCanvas>
          ) : (
            <Story />
          )}
        </main>
      </PrimeReactProvider>
    ),
  ],
  tags: ['autodocs'],
};
export default preview;
