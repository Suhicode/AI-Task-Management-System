import React from 'react';
import { Spinner, Center, Box } from '@chakra-ui/react';

const LoadingSpinner = ({ fullScreen = false, size = 'md', className }) => {
  const spinner = (
    <Center className={className}>
      <Spinner
        thickness="4px"
        speed="0.65s"
        emptyColor="gray.200"
        color="blue.500"
        size={size}
      />
    </Center>
  );

  if (fullScreen) {
    return (
      <Box
        position="fixed"
        top={0}
        left={0}
        right={0}
        bottom={0}
        bg="whiteAlpha.900"
        zIndex="overlay"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        {spinner}
      </Box>
    );
  }

  return spinner;
};

export default LoadingSpinner;
