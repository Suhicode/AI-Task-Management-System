import React from 'react';
import { Box, Flex, useColorModeValue } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const MainLayout: React.FC = () => {
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  return (
    <Flex h="100vh" overflow="hidden" bg={bgColor}>
      {/* Sidebar */}
      <Box
        as="aside"
        w="64"
        h="100%"
        borderRight="1px"
        borderColor={borderColor}
        display={{ base: 'none', md: 'block' }}
        bg="white"
        position="fixed"
        left={0}
        top={0}
        bottom={0}
        zIndex={10}
      >
        <Sidebar />
      </Box>

      {/* Main Content */}
      <Box
        flex={1}
        ml={{ base: 0, md: '256px' }}
        transition="margin-left 0.2s"
        h="100%"
        overflowY="auto"
      >
        {/* Header */}
        <Header />

        {/* Page Content */}
        <Box p={6} maxW="1200px" mx="auto">
          <Outlet />
        </Box>
      </Box>
    </Flex>
  );
};

export default MainLayout;
