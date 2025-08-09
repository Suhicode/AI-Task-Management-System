import React from 'react';
import { Modal, Button, Badge, Row, Col, Spinner } from 'react-bootstrap';
import { formatDate } from '../../../utils/taskUtils';

const TaskDetailsModal = ({ task, show, onHide, loading }) => {
  if (!task) return null;

  return (
    <Modal show={show} onHide={onHide} size="lg" aria-labelledby="taskDetailsModalTitle">
      <Modal.Header closeButton>
        <Modal.Title id="taskDetailsModalTitle">Task Details: {task.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="text-center p-4">
            <div 
              className="d-flex flex-column align-items-center"
              role="alert"
              aria-live="polite"
              aria-busy="true"
              aria-atomic="true"
            >
              <Spinner animation="border" aria-hidden="true" className="mb-2" />
              <p className="mb-0">Loading task details...</p>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="h4 mb-3 sr-only">Task Details</h2>
            
            <Row className="mb-3">
              <Col md={6}>
                <h5 className="h6 mb-1">Status</h5>
                <p className="mb-0">{task.status ? (
                  <Badge 
                    bg={`${task.status === 'completed' ? 'success' : 'primary'}`}
                    aria-label={`Status: ${task.status.replace('_', ' ')}`}
                  >
                    {task.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Badge>
                ) : 'N/A'}</p>
              </Col>
              <Col md={6}>
                <h5 className="h6 mb-1">Priority</h5>
                <p className="mb-0">{task.priority ? (
                  <Badge 
                    bg={
                      task.priority === 'high' ? 'danger' : 
                      task.priority === 'medium' ? 'warning' : 'success'
                    }
                    aria-label={`Priority: ${task.priority}`}
                  >
                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                  </Badge>
                ) : 'N/A'}</p>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={6}>
                <h5 className="h6 mb-1">Assigned To</h5>
                <p className="mb-0" aria-label={task.assignedTo?.name ? `Assigned to ${task.assignedTo.name}` : 'Unassigned'}>
                  {task.assignedTo?.name || 'Unassigned'}
                </p>
              </Col>
              <Col md={6}>
                <h5 className="h6 mb-1">Due Date</h5>
                <p className="mb-0" aria-label={`Due date: ${formatDate(task.dueDate, true) || 'No due date'}`}>
                  {formatDate(task.dueDate) || 'N/A'}
                </p>
              </Col>
            </Row>

            {task.description && (
              <div className="mb-3">
                <h5 className="h6 mb-1">Description</h5>
                <p className="text-muted mb-0" style={{ whiteSpace: 'pre-line' }}>
                  {task.description}
                </p>
              </div>
            )}

            <Row className="text-muted">
              <Col md={6}>
                <h5 className="h6 mb-1">Created At</h5>
                <p className="mb-0" aria-label={`Created on ${formatDate(task.createdAt, true)}`}>
                  {formatDate(task.createdAt)}
                </p>
              </Col>
              <Col md={6}>
                <h5 className="h6 mb-1">Last Updated</h5>
                <p className="mb-0" aria-label={`Last updated on ${formatDate(task.updatedAt, true)}`}>
                  {formatDate(task.updatedAt)}
                </p>
              </Col>
            </Row>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button 
          variant="secondary" 
          onClick={onHide}
          aria-label="Close task details"
        >
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default TaskDetailsModal;
