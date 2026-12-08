import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

const preset = definePreset(Aura, {
  semantic: {
    primary: { 500: '{emerald.500}', 600: '{emerald.600}' },
  },
});

export default { preset, options: { darkModeSelector: '.app-dark' } };
