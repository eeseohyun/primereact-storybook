import type { Preview } from '@storybook/react-vite';
import { PrimeReactProvider } from '@primereact/ui/config';
import theme from '../src/theme';
import '../src/catalog.css';

const license = import.meta.env.VITE_PRIMEUI_LICENSE;

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true, exclude: /^on/ },
    docs: { codePanel: true },
    a11y: { test: 'error' },
  },
  decorators: [
    (Story) => (
      <PrimeReactProvider theme={theme} {...(license ? { license } : {})}>
        <main className="catalog">
          <Story />
        </main>
      </PrimeReactProvider>
    ),
  ],
  tags: ['autodocs'],
};
export default preview;
