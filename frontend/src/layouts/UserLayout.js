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
  Container,
  Text,
  Link,
  Stack,
  Badge,
  Circle,
} from '@chakra-ui/react';
import { HamburgerIcon, ChevronDownIcon } from '@chakra-ui/icons';
import { FaSignOutAlt, FaTasks, FaTachometerAlt, FaUserCircle, FaBell } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const UserLayout = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isOpen, onOpen, onClose } = useDisclosure();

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

  const NavLink = ({ to, icon: Icon, children }) => (
    <Link
      as={RouterLink}
      to={to}
      px={4}
      py={2}
      rounded={'md'}
      display="flex"
      alignItems="center"
      gap={2}
      _hover={{
        textDecoration: 'none',
        bg: 'blue.50',
      }}
      bg={isActive(to) ? 'blue.50' : 'transparent'}
      color={isActive(to) ? 'blue.600' : 'gray.700'}
      fontWeight={isActive(to) ? 'semibold' : 'normal'}
    >
      <Icon />
      {children}
    </Link>
  );

  return (
    <Box minH="100vh" bg="gray.50">
      <Box bg="white" borderBottom={1} borderStyle="solid" borderColor="gray.200">
        <Container maxW="container.xl" py={4}>
          <Flex justify="space-between" align="center">
            <HStack spacing={8} align="center">
              <Text
                as={RouterLink}
                to="/user/dashboard"
                fontSize="xl"
                fontWeight="bold"
                color="blue.600"
                _hover={{ textDecoration: 'none' }}
              >
                My Tasks
              </Text>

              <HStack
                as="nav"
                spacing={4}
                display={{ base: 'none', md: 'flex' }}
              >
                <NavLink to="/user/dashboard" icon={FaTachometerAlt}>
                  Dashboard
                </NavLink>
                <NavLink to="/user/tasks" icon={FaTasks}>
                  My Tasks
                </NavLink>
              </HStack>
            </HStack>

            <HStack spacing={3}>
              <IconButton
                display={{ base: 'flex', md: 'none' }}
                onClick={onOpen}
                icon={<HamburgerIcon />}
                variant="ghost"
                aria-label="Open menu"
              />

              <Box position="relative">
                <IconButton
                  as={RouterLink}
                  to="/user/notifications"
                  icon={<FaBell />}
                  variant="ghost"
                  aria-label="Notifications"
                />
                <Circle
                  size="18px"
                  bg="red.500"
                  color="white"
                  position="absolute"
                  top="-5px"
                  right="-5px"
                  fontSize="xs"
                  fontWeight="bold"
                >
                  3
                </Circle>
              </Box>

              <Menu>
                <MenuButton
                  as={Button}
                  rightIcon={<ChevronDownIcon />}
                  leftIcon={<FaUserCircle />}
                  variant="ghost"
                >
                  {currentUser?.name || 'User'}
                </MenuButton>
                <MenuList>
                  <MenuItem
                    as={RouterLink}
                    to="/user/profile"
                    icon={<FaUserCircle />}
                  >
                    Profile
                  </MenuItem>
                  <MenuItem icon={<FaSignOutAlt />} onClick={handleLogout}>
                    Logout
                  </MenuItem>
                </MenuList>
              </Menu>
            </HStack>
          </Flex>

          {/* Mobile menu */}
          {isOpen && (
            <Box pb={4} display={{ md: 'none' }}>
              <Stack as="nav" spacing={4}>
                <NavLink to="/user/dashboard" icon={FaTachometerAlt}>
                  Dashboard
                </NavLink>
                <NavLink to="/user/tasks" icon={FaTasks}>
                  My Tasks
                </NavLink>
              </Stack>
            </Box>
          )}
        </Container>
      </Box>

      <Container maxW="container.xl" py={8}>
        <Outlet />
      </Container>
    </Box>
  );
};

export default UserLayout;
