import React, { useState } from 'react';
import {
  Box,
  Heading,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  useToast,
  FormControl,
  FormLabel,
  Input,
  Button,
  Switch,
  Textarea,
  VStack,
  HStack,
  Text
} from '@chakra-ui/react';
import api from '../../../config/axios';

const AdminSettings = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({
    appName: 'AI Task Manager',
    logoUrl: '',
    theme: 'light',
    notificationsEnabled: true,
    maintenanceMode: false,
    emailNotifications: true,
    slackWebhook: ''
  });
  const toast = useToast();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleToggleChange = (name) => {
    setSettings(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await api.put('/admin/settings', settings);
      toast({
        title: 'Settings saved',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: 'Error saving settings',
        description: error.response?.data?.message || 'Failed to save settings',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box p="4">
      <Heading mb="6">System Settings</Heading>
      
      <Tabs variant="enclosed">
        <TabList>
          <Tab>General</Tab>
          <Tab>Appearance</Tab>
          <Tab>Notifications</Tab>
          <Tab>Integrations</Tab>
        </TabList>

        <TabPanels>
          <TabPanel>
            <VStack spacing={4} align="stretch">
              <FormControl>
                <FormLabel>Application Name</FormLabel>
                <Input 
                  name="appName" 
                  value={settings.appName} 
                  onChange={handleInputChange} 
                />
              </FormControl>
              
              <FormControl>
                <FormLabel>Logo URL</FormLabel>
                <Input 
                  name="logoUrl" 
                  value={settings.logoUrl} 
                  onChange={handleInputChange} 
                  placeholder="https://example.com/logo.png"
                />
              </FormControl>
            </VStack>
          </TabPanel>
          
          <TabPanel>
            <VStack spacing={4} align="stretch">
              <FormControl>
                <FormLabel>Theme</FormLabel>
                <Select 
                  name="theme" 
                  value={settings.theme} 
                  onChange={handleInputChange}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System Default</option>
                </Select>
              </FormControl>
            </VStack>
          </TabPanel>
          
          <TabPanel>
            <VStack spacing={4} align="stretch">
              <FormControl display="flex" alignItems="center">
                <Switch 
                  id="notifications" 
                  isChecked={settings.notificationsEnabled}
                  onChange={() => handleToggleChange('notificationsEnabled')}
                />
                <FormLabel htmlFor="notifications" mb="0" ml="3">
                  Enable Notifications
                </FormLabel>
              </FormControl>
              
              <FormControl display="flex" alignItems="center">
                <Switch 
                  id="email-notifications" 
                  isChecked={settings.emailNotifications}
                  onChange={() => handleToggleChange('emailNotifications')}
                />
                <FormLabel htmlFor="email-notifications" mb="0" ml="3">
                  Email Notifications
                </FormLabel>
              </FormControl>
            </VStack>
          </TabPanel>
          
          <TabPanel>
            <VStack spacing={4} align="stretch">
              <FormControl>
                <FormLabel>Slack Webhook URL</FormLabel>
                <Input 
                  name="slackWebhook" 
                  value={settings.slackWebhook} 
                  onChange={handleInputChange} 
                  placeholder="https://hooks.slack.com/services/..."
                />
              </FormControl>
            </VStack>
          </TabPanel>
        </TabPanels>
      </Tabs>
      
      <HStack mt={6}>
        <Button 
          colorScheme="blue" 
          isLoading={isLoading}
          onClick={handleSubmit}
        >
          Save Settings
        </Button>
        <Button variant="outline">Reset to Defaults</Button>
      </HStack>
    </Box>
  );
};

export default AdminSettings;
