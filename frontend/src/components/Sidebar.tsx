import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Icon,
  Text,
  Flex,
  useColorModeValue,
  Divider,
  IconButton,
  Tooltip,
  Link as ChakraLink,
} from '@chakra-ui/react';
import {
  FiHome,
  FiCheckSquare,
  FiCalendar,
  FiPieChart,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface NavItemProps {
  icon: React.ElementType;
  to: string;
  label: string;
  isActive: boolean;
  isCollapsed?: boolean;
  onClick?: () => void;
}

const NavItem: React.FC<NavItemProps> = ({
  icon: Icon,
  to,
  label,
  isActive,
  isCollapsed = false,
  onClick,
}) => {
  const activeBg = useColorModeValue('blue.50', 'blue.900');
  const activeColor = useColorModeValue('blue.600', 'blue.200');
  const hoverBg = useColorModeValue('gray.100', 'gray.700');
  const color = useColorModeValue('gray.700', 'gray.300');

  if (isCollapsed) {
    return (
      <Tooltip label={label} placement="right" hasArrow>
        <Box
          as={RouterLink}
          to={to}
          p={3}
          borderRadius="md"
          bg={isActive ? activeBg : 'transparent'}
          color={isActive ? activeColor : color}
          _hover={{
            bg: isActive ? activeBg : hoverBg,
            textDecoration: 'none',
          }}
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Icon as={Icon} boxSize={5} />
        </Box>
      </Tooltip>
    );
  }

  return (
    <ChakraLink
      as={RouterLink}
      to={to}
      w="full"
      justifyContent={isCollapsed ? 'center' : 'flex-start'}
      px={4}
      py={3}
      borderRadius="md"
      bg={isActive ? 'blue.50' : 'transparent'}
      color={isActive ? 'blue.600' : 'inherit'}
      _hover={{
        bg: 'blue.50',
        color: 'blue.600',
      }}
      onClick={onClick}
      transition="all 0.2s"
      display="flex"
      alignItems="center"
    >
      <Icon as={Icon} boxSize={5} mr={3} />
      <Text fontWeight={isActive ? 'semibold' : 'normal'}>{label}</Text>
    </ChakraLink>
  );
};

interface SidebarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const bg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const navItems = [
    { icon: FiHome, label: 'Dashboard', to: '/dashboard' },
    { icon: FiCheckSquare, label: 'Tasks', to: '/tasks' },
    { icon: FiCalendar, label: 'Calendar', to: '/calendar' },
    { icon: FiPieChart, label: 'Analytics', to: '/analytics' },
    { icon: FiSettings, label: 'Settings', to: '/settings' },
  ];

  return (
    <Box h="full" bg={bg} borderRight="1px" borderColor={borderColor}>
      {/* Sidebar Header */}
      <Flex
        h="16"
        px={4}
        alignItems="center"
        justifyContent={isCollapsed ? 'center' : 'space-between'}
        borderBottom="1px"
        borderColor={borderColor}
      >
        {!isCollapsed && (
          <Text fontSize="xl" fontWeight="bold" color="blue.600">
            TaskMaster
          </Text>
        )}
        <IconButton
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          icon={isCollapsed ? <FiMenu /> : <FiX />}
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          display={{ base: 'none', md: 'inline-flex' }}
        />
      </Flex>

      {/* Navigation */}
      <VStack spacing={1} p={2} align={isCollapsed ? 'center' : 'stretch'}>
        {navItems.map((item) => (
          <NavItem
            key={item.to}
            icon={item.icon}
            label={item.label}
            to={item.to}
            isActive={pathname.startsWith(item.to)}
            isCollapsed={isCollapsed}
          />
        ))}
      </VStack>

      <Divider my={2} />

      {/* User Profile */}
      <Box p={4} position="absolute" bottom={0} left={0} right={0}>
        <NavItem
          icon={FiLogOut}
          label="Logout"
          to="/login"
          isActive={false}
          isCollapsed={isCollapsed}
          onClick={() => {
            logout();
          }}
        />
      </Box>
    </Box>
  );
};

export default Sidebar;
