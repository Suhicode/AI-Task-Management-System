import React, { useState } from 'react';
import {
  Box,
  Flex,
  Heading,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Icon,
  useColorModeValue
} from '@chakra-ui/react';
import { FiGrid, FiUsers, FiSettings } from 'react-icons/fi';
import AdminTasks from './tasks/AdminTasks';
import AdminUsers from './users/AdminUsers';
import AdminSettings from './settings/AdminSettings';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  
  return (
    <Box p={4}>
      <Heading mb={8}>Admin Dashboard</Heading>
      
      <Tabs 
        variant="enclosed" 
        index={activeTab} 
        onChange={setActiveTab}
        isLazy
      >
        <TabList borderBottom="1px" borderColor={borderColor}>
          <Tab>
            <Flex align="center">
              <Icon as={FiGrid} mr={2} />
              Tasks
            </Flex>
          </Tab>
          <Tab>
            <Flex align="center">
              <Icon as={FiUsers} mr={2} />
              Users
            </Flex>
          </Tab>
          <Tab>
            <Flex align="center">
              <Icon as={FiSettings} mr={2} />
              Settings
            </Flex>
          </Tab>
        </TabList>

        <TabPanels>
          <TabPanel p={0} pt={4}>
            <AdminTasks />
          </TabPanel>
          <TabPanel p={0} pt={4}>
            <AdminUsers />
          </TabPanel>
          <TabPanel p={0} pt={4}>
            <AdminSettings />
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
};

export default AdminDashboard;
