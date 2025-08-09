import React, { Suspense } from 'react';
import { ChakraProvider, CSSReset, extendTheme, Spinner, Box } from '@chakra-ui/react';

// Import routes and context
import AppRoutes from './routes/AppRoutes';
import { AuthProvider } from './context/AuthContext';

// Define theme
const theme = extendTheme({
  config: {
    initialColorMode: 'light',
    useSystemColorMode: false,
  },
  styles: {
    global: () => ({
      'html, body, #root': {
        height: '100%',
        margin: 0,
        padding: 0,
      },
      body: {
        fontFamily: "'Inter', sans-serif",
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      },
    }),
  },
  components: {
    Button: {
      baseStyle: {
        fontWeight: 'medium',
        borderRadius: 'md',
      },
    },
    Input: {
      baseStyle: {
        field: {
          borderRadius: 'md',
        },
      },
    },
  },
});

// Loading fallback component
const PageLoadingFallback = () => (
  <Box 
    display="flex" 
    justifyContent="center" 
    alignItems="center" 
    minHeight="100vh"
    bg="gray.50"
  >
    <Spinner size="xl" color="blue.500" />
  </Box>
);

// Main App Component
const App = () => {
  return (
    <>
      <CSSReset />
      <AuthProvider>
        <Suspense fallback={<PageLoadingFallback />}>
          <AppRoutes />
        </Suspense>
      </AuthProvider>
    </>
  );
};

export default App;
