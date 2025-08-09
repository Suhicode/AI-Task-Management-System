import React from 'react';
import { Box, Heading, useColorModeValue } from '@chakra-ui/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const TaskTrendsChart = ({ tasks }) => {
  const textColor = useColorModeValue('gray.700', 'whiteAlpha.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.300');
  const tooltipBg = useColorModeValue('white', '#2D3748');
  const tooltipBorder = useColorModeValue('#E2E8F0', '#4A5568');
  const gridColor = useColorModeValue('#eee', '#444');
  
  // Group tasks by status and week
  const getWeekNumber = (dateString) => {
    const date = new Date(dateString);
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  };

  const tasksByWeek = tasks.reduce((acc, task) => {
    if (!task.dueDate || task.dueDate === 'No due date') return acc;
    
    const week = `Week ${getWeekNumber(task.dueDate)}`;
    if (!acc[week]) {
      acc[week] = { week, completed: 0, pending: 0, inProgress: 0 };
    }
    
    if (task.status === 'COMPLETED') acc[week].completed += 1;
    else if (task.status === 'IN-PROGRESS') acc[week].inProgress += 1;
    else acc[week].pending += 1;
    
    return acc;
  }, {});

  const chartData = Object.values(tasksByWeek).sort((a, b) => 
    Number.parseInt(a.week.split(' ')[1], 10) - Number.parseInt(b.week.split(' ')[1], 10)
  );

  if (chartData.length === 0) {
    return null; // Don't render if no dated tasks
  }

  return (
    <Box 
      bg={cardBg} 
      p={4} 
      borderRadius="lg" 
      boxShadow="sm"
      mt={6}
      color={textColor}
    >
      <Heading size="md" mb={4} textAlign="center">Task Completion Trends</Heading>
      <Box height="300px">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="week" stroke={textColor} />
            <YAxis stroke={textColor} />
            <Tooltip 
              contentStyle={{
                backgroundColor: tooltipBg,
                borderColor: tooltipBorder,
                color: textColor
              }}
            />
            <Legend />
            <Bar dataKey="completed" name="Completed" fill="#00C49F" />
            <Bar dataKey="inProgress" name="In Progress" fill="#FFBB28" />
            <Bar dataKey="pending" name="Pending" fill="#FF8042" />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
};

export default TaskTrendsChart;
