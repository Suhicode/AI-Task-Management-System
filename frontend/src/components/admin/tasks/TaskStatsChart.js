import React from 'react';
import { Box, Heading, useColorModeValue } from '@chakra-ui/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const TaskStatsChart = ({ tasks }) => {
  const cardBg = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'white');
  
  // Calculate task statistics
  const taskStats = {
    completed: tasks.filter(t => t.status === 'COMPLETED').length,
    inProgress: tasks.filter(t => t.status === 'IN-PROGRESS').length,
    pending: tasks.filter(t => t.status === 'PENDING').length,
    total: tasks.length
  };

  const data = [
    { name: 'Completed', value: taskStats.completed },
    { name: 'In Progress', value: taskStats.inProgress },
    { name: 'Pending', value: taskStats.pending },
  ].filter(item => item.value > 0);

  if (taskStats.total === 0) {
    return (
      <Box 
        bg={cardBg} 
        p={4} 
        borderRadius="lg" 
        boxShadow="sm"
        textAlign="center"
        color={textColor}
      >
        <Heading size="md" mb={2}>Task Distribution</Heading>
        <Box py={8} color="gray.500">
          No tasks available for visualization
        </Box>
      </Box>
    );
  }

  return (
    <Box 
      bg={cardBg} 
      p={4} 
      borderRadius="lg" 
      boxShadow="sm"
      color={textColor}
    >
      <Heading size="md" mb={4} textAlign="center">Task Distribution</Heading>
      <Box height="300px">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value) => [value, 'Tasks']}
              labelFormatter={(label) => `Status: ${label}`}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
};

export default TaskStatsChart;
