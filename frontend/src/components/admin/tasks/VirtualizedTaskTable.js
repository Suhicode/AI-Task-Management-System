import React, { useCallback, useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import { Button } from 'react-bootstrap';
import { format } from 'date-fns';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';

const ROW_HEIGHT = 60; // Adjust based on your design

const VirtualizedTaskTable = ({ 
  tasks, 
  onView, 
  onEdit, 
  onDelete, 
  selectedTasks, 
  onSelectTask,
  onSelectAll,
  selectAll
}) => {
  // Memoize the row component to prevent unnecessary re-renders
  const Row = useCallback(({ index, style }) => {
    const task = tasks[index];
    if (!task) return null;

    const handleView = () => onView(task);
    const handleEdit = () => onEdit(task);
    const handleDelete = () => onDelete(task._id);
    const handleSelect = () => onSelectTask(task._id);

    return (
      <div 
        style={style}
        className={`d-flex align-items-center border-bottom ${index % 2 === 0 ? 'bg-light' : 'bg-white'}`}
      >
        <div className="px-3" style={{ width: '40px' }}>
          <input
            type="checkbox"
            checked={selectedTasks.includes(task._id)}
            onChange={handleSelect}
            className="form-check-input"
            aria-label={`Select task: ${task.title}`}
          />
        </div>
        <div style={{ width: '25%' }} className="px-2 text-truncate" title={task.title}>
          {task.title}
        </div>
        <div style={{ width: '15%' }} className="px-2">
          <span className={`badge bg-${getStatusBadgeClass(task.status)}`}>
            {task.status}
          </span>
        </div>
        <div style={{ width: '15%' }} className="px-2 text-truncate" title={task.assignedTo?.name || 'Unassigned'}>
          {task.assignedTo?.name || 'Unassigned'}
        </div>
        <div style={{ width: '15%' }} className="px-2">
          {task.dueDate ? format(new Date(task.dueDate), 'MMM dd, yyyy') : 'No due date'}
        </div>
        <div style={{ width: '10%' }} className="px-2 d-flex justify-content-end">
          <Button 
            type="button"
            variant="outline-primary"
            size="sm"
            className="me-1"
            onClick={handleView}
            title="View Details"
            aria-label={`View details for ${task.title}`}
          >
            <FaEye aria-hidden="true" />
          </Button>
          <Button 
            type="button"
            variant="outline-secondary"
            size="sm"
            className="me-1"
            onClick={handleEdit}
            title="Edit Task"
            aria-label={`Edit ${task.title}`}
          >
            <FaEdit aria-hidden="true" />
          </Button>
          <Button 
            type="button"
            variant="outline-danger"
            size="sm"
            onClick={handleDelete}
            title="Delete Task"
            aria-label={`Delete ${task.title}`}
          >
            <FaTrash aria-hidden="true" />
          </Button>
        </div>
      </div>
    );
  }, [tasks, selectedTasks, onSelectTask, onView, onEdit, onDelete]);

  // Memoize the status badge class getter
  const getStatusBadgeClass = useCallback((status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in-progress':
        return 'primary';
      case 'overdue':
        return 'danger';
      case 'pending':
      default:
        return 'secondary';
    }
  }, []);
  
  // Memoize the list to prevent unnecessary re-renders
  const memoizedList = useMemo(() => {
    return (
      <List
        height={Math.min(400, tasks.length * ROW_HEIGHT)}
        itemCount={tasks.length}
        itemSize={ROW_HEIGHT}
        width="100%"
        className="list-unstyled"
      >
        {Row}
      </List>
    );
  }, [tasks.length, Row]);

  return (
    <div className="border rounded">
      {/* Table Header */}
      <div className="d-flex align-items-center bg-light border-bottom p-2 fw-bold">
        <div style={{ width: '40px' }} className="px-3">
          <input
            type="checkbox"
            checked={selectAll}
            onChange={onSelectAll}
            className="form-check-input"
          />
        </div>
        <div style={{ width: '25%' }} className="px-2">Title</div>
        <div style={{ width: '15%' }} className="px-2">Status</div>
        <div style={{ width: '15%' }} className="px-2">Assigned To</div>
        <div style={{ width: '15%' }} className="px-2">Due Date</div>
        <div style={{ width: '10%' }} className="px-2 text-end">Actions</div>
      </div>

      {/* Virtualized List */}
      {tasks.length > 0 ? (
        memoizedList
      ) : (
        <div className="text-center p-4 text-muted">
          No tasks found. Create a new task to get started.
        </div>
      )}
    </div>
  );
};

export default React.memo(VirtualizedTaskTable);
