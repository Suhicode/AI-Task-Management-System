import { useState, useCallback, useRef } from 'react';
import {
  Box,
  Heading,
  useDisclosure,
  Button,
  useToast,
  Flex,
  Text,
  useColorModeValue
} from '@chakra-ui/react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { DateSelectArg, EventClickArg, EventDropArg, EventContentArg } from '@fullcalendar/core';
import { AddIcon } from '@chakra-ui/icons';
import { useQuery, useQueryClient } from 'react-query';
import axios from '../config/axios';
import TaskForm from '../components/TaskForm';
import type { Task } from '../types/task';

// No need for a ref type since we're not using the ref

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end?: Date;
  allDay?: boolean;
  extendedProps: {
    description: string;
    status: Task['status'];
    priority: Task['priority'];
    category: Task['category'];
  };
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  [key: string]: string | number | boolean | Date | undefined | Record<string, unknown>; // Allow additional properties with specific types
}

const priorityColors: Record<Task['priority'], string> = {
  low: 'green',
  medium: 'yellow',
  high: 'red',
};

const Calendar: React.FC = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  // No need for a ref since we're not using it
  const toast = useToast();
  const queryClient = useQueryClient();
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  // Fetch tasks
  const { data: tasks = [] } = useQuery<Task[]>('tasks', async () => {
    const { data } = await axios.get('/tasks');
    return data.data;
  });

  // Format tasks for FullCalendar
  const events: CalendarEvent[] = tasks
    .filter((task): task is Task & { _id: string } => Boolean(task._id))
    .map(task => {
      const event: CalendarEvent = {
        id: task._id,
        title: task.title,
        start: task.dueDate ? new Date(task.dueDate) : new Date(),
        end: task.dueDate ? new Date(new Date(task.dueDate).getTime() + (task.duration || 60) * 60000) : new Date(),
        extendedProps: {
          description: task.description,
          status: task.status,
          priority: task.priority,
          category: task.category,
        },
        backgroundColor: `${priorityColors[task.priority]}50`,
        borderColor: priorityColors[task.priority],
        textColor: 'black',
      };
      return event;
    });

  // Handle date selection
  const handleDateSelect = useCallback((selectInfo: DateSelectArg) => {
    setSelectedDate(selectInfo.start);
    setSelectedTask(null);
    onOpen();
  }, [onOpen]);

  // Handle event click
  const handleEventClick = useCallback((clickInfo: EventClickArg) => {
    const taskId = clickInfo.event.id;
    const task = tasks.find(t => t._id === taskId);
    if (task) {
      setSelectedTask(task);
      onOpen();
    }
  }, [onOpen, tasks]);

  // Handle event drop
  const handleEventDrop = useCallback(async (dropInfo: EventDropArg) => {
    try {
      const taskId = dropInfo.event.id;
      const newDueDate = dropInfo.event.start;
      
      if (!newDueDate) return;
      
      await axios.put(`/tasks/${taskId}`, {
        dueDate: newDueDate.toISOString()
      });
      
      await queryClient.invalidateQueries('tasks');
      toast({
        title: 'Task updated',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error updating task:', error);
      toast({
        title: 'Error updating task',
        description: 'Could not update the task. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  }, [queryClient, toast]);

  return (
    <Box p={6}>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading as="h1" size="xl">
          Calendar
        </Heading>
        <Button leftIcon={<AddIcon />} colorScheme="blue" onClick={onOpen}>
          Add Task
        </Button>
      </Flex>

      <Box bg={cardBg} p={4} rounded="lg" boxShadow="sm" border="1px" borderColor={borderColor}>
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={events}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          weekends={true}
          nowIndicator={true}
          select={handleDateSelect}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          editable={true}
          eventContent={(eventInfo: EventContentArg) => {
            const timeText = eventInfo.timeText || '';
            return (
              <Box p={1}>
                <Text fontSize="sm" fontWeight="medium" noOfLines={1}>
                  {eventInfo.event.title}
                </Text>
                {timeText && (
                  <Text fontSize="xs" noOfLines={1}>
                    {timeText}
                  </Text>
                )}
              </Box>
            );
          }}
        />
      </Box>

      {/* Task Form Modal */}
      <TaskForm
        isOpen={isOpen}
        onClose={() => {
          onClose();
          setSelectedTask(null);
          setSelectedDate(null);
        }}
        task={selectedTask}
        initialValues={selectedTask ? undefined : selectedDate ? { dueDate: selectedDate.toISOString() } : undefined}
      />
    </Box>
  );
};

export default Calendar;
