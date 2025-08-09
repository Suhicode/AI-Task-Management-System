export type TaskStatus = 'pending' | 'in-progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskCategory = 'work' | 'personal' | 'shopping' | 'health' | 'other';

export interface Task {
  _id?: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  duration?: number;
  dueDate?: string;
  createdAt?: string;
  updatedAt?: string;
  user?: string;
}

export interface TaskFormData extends Omit<Task, '_id' | 'createdAt' | 'updatedAt' | 'user'> {
  // Add any additional form-specific fields if needed
}
