import React from 'react';
import { createRoot } from 'react-dom/client';
import { ChakraProvider, ColorModeScript } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Debug: Log Router initialization
console.log('Initializing BrowserRouter in index.tsx');

import App from './App';
import theme from './theme';

const queryClient = new QueryClient();

const container = document.getElementById('root');
if (!container) throw new Error('Failed to find the root element');
const root = createRoot(container);

// Create a wrapper component to help debug Router issues
const AppWithRouter = () => {
  console.log('Rendering AppWithRouter');
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
};

root.render(
  <React.StrictMode>
    <ChakraProvider theme={theme}>
      <ColorModeScript initialColorMode={theme.config.initialColorMode} />
      <QueryClientProvider client={queryClient}>
        <AppWithRouter />
      </QueryClientProvider>
    </ChakraProvider>
  </React.StrictMode>
);
