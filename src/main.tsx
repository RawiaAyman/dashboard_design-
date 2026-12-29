import GlobalStyles from '@mui/material/GlobalStyles';
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { ToastProvider } from './components/common/Toast';
import { SessionStateProvider } from './hooks/useSessionState';
import { theme } from './theme/theme';
import { cssVariables } from './theme/tokens';

import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/m-plus-rounded-1c/latin-700.css';
import '@fontsource/m-plus-rounded-1c/latin-800.css';
// Order matters: later files override earlier ones.
import './styles/reset.css';
import './styles/layout.css';
import './styles/cards.css';
import './styles/table.css';
import './styles/popover.css';
import './styles/vendor-material.css';
import './styles/quality-control.css';
import './styles/quality-control-grades.css';
import './styles/content.css';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60_000, refetchOnWindowFocus: false, retry: 1 } },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* injectFirst lets the stylesheets override MUI defaults */}
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <GlobalStyles styles={{ ':root': cssVariables }} />
        <QueryClientProvider client={queryClient}>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <SessionStateProvider>
              <ToastProvider>
                <App />
              </ToastProvider>
            </SessionStateProvider>
          </BrowserRouter>
        </QueryClientProvider>
      </ThemeProvider>
    </StyledEngineProvider>
  </StrictMode>,
);
