import React from 'react';
import { Outlet, Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Flex,
  HStack,
  IconButton,
  Button,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useDisclosure,
  useColorMode,
  useColorModeValue,
  Container,
  Text,
  Link,
  Stack,
  VStack,
  Divider,
  Icon,
  Avatar,
  Switch,
  Spacer,
  Heading
} from '@chakra-ui/react';
import { HamburgerIcon, MoonIcon, SunIcon } from '@chakra-ui/icons';
import { FiHome, FiUsers, FiCheckSquare, FiSettings, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const AdminLayout = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { colorMode, toggleColorMode } = useColorMode();
  
  const bgColor = useColorModeValue('gray.50', 'gray.800');
  const sidebarBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  const NavLink = ({ to, icon, children }) => {
    const activeBg = useColorModeValue('blue.50', 'blue.700');
    const activeColor = useColorModeValue('blue.600', 'blue.200');
    const hoverBg = useColorModeValue('gray.100', 'gray.600');
    
    return (
      <Link
        as={RouterLink}
        to={to}
        px={4}
        py={3}
        mx={2}
        rounded={'md'}
        display="flex"
        alignItems="center"
        bg={isActive(to) ? activeBg : 'transparent'}
        color={isActive(to) ? activeColor : 'inherit'}
        _hover={{
          textDecoration: 'none',
          bg: hoverBg,
        }}
      >
        <Icon as={icon} mr={3} />
        {children}
      </Link>
    );
  };

  return (
    <Box display="grid" gridTemplateColumns={{base: "1fr", md: "250px 1fr"}} minH="100vh">
      {/* Sidebar */}
      <Box 
        as="nav" 
        bg={sidebarBg}
        borderRight="1px" 
        borderColor={borderColor}
        display={{base: isOpen ? 'block' : 'none', md: 'block'}}
        position={{base: 'fixed', md: 'relative'}}
        zIndex={10}
        w={{base: '250px', md: '100%'}}
        h="100vh"
      >
        <VStack align="stretch" spacing={0} h="full">
          <Box p={4} borderBottom="1px" borderColor={borderColor}>
            <Heading size="md" mb={6}>Admin Dashboard</Heading>
            <HStack>
              <Avatar size="sm" name={currentUser?.name} />
              <Text fontSize="sm">{currentUser?.name}</Text>
            </HStack>
          </Box>
          
          <VStack align="stretch" spacing={1} p={2} flex={1}>
            <NavLink to="/admin" icon={FiHome}>Overview</NavLink>
            <NavLink to="/admin/users" icon={FiUsers}>Users</NavLink>
            <NavLink to="/admin/tasks" icon={FiCheckSquare}>Tasks</NavLink>
            <NavLink to="/admin/settings" icon={FiSettings}>Settings</NavLink>
          </VStack>
          
          <Box p={4} borderTop="1px" borderColor={borderColor}>
            <HStack justify="space-between">
              <HStack>
                <Icon as={colorMode === 'light' ? SunIcon : MoonIcon} />
                <Text fontSize="sm">{colorMode === 'light' ? 'Light' : 'Dark'} Mode</Text>
              </HStack>
              <Switch isChecked={colorMode === 'dark'} onChange={toggleColorMode} />
            </HStack>
            <Button 
              mt={4}
              w="full" 
              variant="ghost" 
              leftIcon={<FiLogOut />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Box>
        </VStack>
      </Box>

      {/* Main Content */}
      <Box bg={bgColor}>
        {/* Mobile Header */}
        <Flex 
          display={{base: 'flex', md: 'none'}} 
          p={2} 
          borderBottom="1px" 
          borderColor={borderColor}
          align="center"
        >
          <IconButton 
            icon={<HamburgerIcon />} 
            variant="ghost" 
            onClick={isOpen ? onClose : onOpen} 
            aria-label="Toggle Menu" 
          />
          <Text ml={2} fontWeight="bold">Admin Dashboard</Text>
          <Spacer />
          <IconButton 
            icon={colorMode === 'light' ? <MoonIcon /> : <SunIcon />} 
            variant="ghost" 
            onClick={toggleColorMode} 
            aria-label="Toggle Color Mode" 
          />
        </Flex>
        
        {/* Page Content */}
        <Container maxW="container.xl" p={4}>
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
};

export default AdminLayout;
