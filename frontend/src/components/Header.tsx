import React from 'react';
import {
  Box,
  Flex,
  IconButton,
  useColorMode,
  useColorModeValue,
  Text,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  useDisclosure,
  Button,
  Icon,
} from '@chakra-ui/react';
import { FiMenu, FiMoon, FiSun, FiBell, FiPlus } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onOpenSidebar?: () => void;
  showSidebarButton?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onOpenSidebar, showSidebarButton = true }) => {
  const { colorMode, toggleColorMode } = useColorMode();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const bg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box
      as="header"
      bg={bg}
      px={6}
      py={4}
      borderBottom="1px"
      borderColor={borderColor}
      position="sticky"
      top={0}
      zIndex={5}
    >
      <Flex align="center" justify="space-between">
        {/* Left side */}
        <Flex align="center">
          {showSidebarButton && (
            <IconButton
              icon={<FiMenu />}
              variant="ghost"
              aria-label="Open menu"
              onClick={onOpenSidebar}
              display={{ base: 'inline-flex', md: 'none' }}
              mr={2}
            />
          )}
          <Text fontSize="xl" fontWeight="bold">
            TaskMaster
          </Text>
        </Flex>

        {/* Right side */}
        <Flex align="center">
          <Button
            leftIcon={<Icon as={FiPlus} />}
            colorScheme="blue"
            size="sm"
            mr={4}
            onClick={() => navigate('/tasks/new')}
          >
            New Task
          </Button>

          <IconButton
            icon={colorMode === 'light' ? <FiMoon /> : <FiSun />}
            variant="ghost"
            aria-label="Toggle color mode"
            onClick={toggleColorMode}
            mr={2}
          />

          <IconButton
            icon={<FiBell />}
            variant="ghost"
            aria-label="Notifications"
            position="relative"
            mr={2}
          >
            <Box
              position="absolute"
              top={2}
              right={2}
              w={2}
              h={2}
              bg="red.500"
              borderRadius="full"
            />
          </IconButton>

          <Menu>
            <MenuButton
              as={Button}
              variant="ghost"
              leftIcon={
                <Avatar
                  size="sm"
                  name={user?.name}
                  src={user?.avatar}
                  bg="blue.500"
                  color="white"
                />
              }
              px={2}
              _hover={{ bg: 'gray.100' }}
              _active={{ bg: 'gray.200' }}
            >
              <Box textAlign="left" display={{ base: 'none', md: 'block' }}>
                <Text fontSize="sm" fontWeight="medium">
                  {user?.name}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  {user?.email}
                </Text>
              </Box>
            </MenuButton>
            <MenuList>
              <MenuItem onClick={() => navigate('/profile')}>
                Profile
              </MenuItem>
              <MenuItem onClick={() => navigate('/settings')}>
                Settings
              </MenuItem>
              <MenuDivider />
              <MenuItem color="red.500" onClick={handleLogout}>
                Logout
              </MenuItem>
            </MenuList>
          </Menu>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Header;
