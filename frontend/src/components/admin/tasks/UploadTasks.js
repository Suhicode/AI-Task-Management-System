import React, { useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row, Spinner, Table } from 'react-bootstrap';
import { FaFileUpload, FaDownload, FaTimes } from 'react-icons/fa';
import api from '../../../config/axios';

const UploadTasks = () => {
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    
    if (!selectedFile) return;

    // Check file type
    const fileType = selectedFile.name.split('.').pop().toLowerCase();
    if (!['csv', 'xlsx', 'xls'].includes(fileType)) {
      setError('Please upload a CSV or Excel file');
      return;
    }

    // Check file size (max 10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size should be less than 10MB');
      return;
    }

    setFile(selectedFile);
    setError('');
    setSuccess('');
    
    // Preview the file
    previewFile(selectedFile);
  };

  const previewFile = (file) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        // For demo purposes, we'll just show a preview of the first 5 rows
        // In a real app, you would parse the file properly
        const content = e.target.result;
        const lines = content.split('\n').slice(0, 6); // First 5 rows + header
        
        // Simple CSV parsing (for demo)
        const preview = lines.map((line, index) => {
          if (index === 0) {
            // Header row
            return { isHeader: true, data: line.split(',').map(h => h.trim()) };
          } else {
            // Data rows
            return { isHeader: false, data: line.split(',').map(cell => cell.trim()) };
          }
        });
        
        setPreviewData(preview);
      } catch (err) {
        console.error('Error previewing file:', err);
        setError('Error previewing file. Please check the file format.');
      }
    };
    
    reader.onerror = () => {
      setError('Error reading file');
    };
    
    reader.readAsText(file);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreviewData([]);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    const formData = new FormData();
    // Make sure to append the file with the correct field name 'file' that matches the multer configuration
    formData.append('file', file);

    try {
      setUploading(true);
      setError('');
      setSuccess('');
      
      // Get the token from localStorage
      const token = localStorage.getItem('token');
      console.log('Using token:', token ? 'Token exists' : 'No token found');
      
      if (!token) {
        throw new Error('No authentication token found. Please log in again.');
      }
      
      console.log('Sending file upload request');
      console.log('File details:', {
        name: file.name,
        type: file.type,
        size: file.size
      });
      
      // Use the configured api instance
      const response = await api.post('/tasks/import', formData, {
        // The interceptor will add the token to the headers
        headers: {
          // Let the browser set the Content-Type with the correct boundary
        },
        withCredentials: true,
        // Handle all status codes
        validateStatus: () => true
      });
      
      console.log('Upload response:', response);
      
      if (response.status >= 200 && response.status < 300) {
        setSuccess(`Successfully uploaded ${response.data.count || 0} tasks!`);
        setFile(null);
        setPreviewData([]);
        
        if (response.data.errors && response.data.errors.length > 0) {
          setError(`Some rows had errors: ${response.data.errors.join('; ')}`);
        }
      } else {
        // Handle error responses
        const errorMessage = response.data?.message || 
                             response.data?.error?.message ||
                             `Error uploading file (Status: ${response.status})`;
        setError(errorMessage);
        console.error('Upload failed:', response.data);
      }
    } catch (err) {
      console.error('Error uploading file:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        stack: err.stack
      });
      setError(err.response?.data?.message || 'Error uploading file. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    // Create CSV template
    const headers = ['userId', 'title', 'description', 'dueDate', 'priority'];
    const exampleData = [
      ['user123', 'Complete project', 'Finish the project documentation', '2023-12-31', 'high'],
      ['user456', 'Review code', 'Code review for PR #123', '2023-11-15', 'medium'],
      ['user789', 'Team meeting', 'Weekly sync with the team', '2023-11-10', 'low']
    ];
    
    let csvContent = headers.join(',') + '\n';
    exampleData.forEach(row => {
      csvContent += row.join(',') + '\n';
    });
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'tasks_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Container fluid>
      <h2 className="mb-4">Bulk Upload Tasks</h2>
      
      <Row>
        <Col md={8}>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title>Upload Tasks</Card.Title>
              <Card.Text className="text-muted">
                Upload a CSV or Excel file to create multiple tasks at once.
              </Card.Text>
              
              <Form onSubmit={handleSubmit}>
                <Form.Group controlId="formFile" className="mb-3">
                  <Form.Label>Select File (CSV or Excel)</Form.Label>
                  <div className="d-flex gap-2">
                    <Form.Control 
                      type="file" 
                      accept=".csv,.xlsx,.xls" 
                      onChange={handleFileChange}
                      disabled={uploading}
                    />
                    <Button 
                      variant="outline-secondary" 
                      onClick={downloadTemplate}
                      disabled={uploading}
                    >
                      <FaDownload className="me-1" /> Template
                    </Button>
                  </div>
                  <Form.Text className="text-muted">
                    File should have columns: userId, title, description, dueDate, priority
                  </Form.Text>
                </Form.Group>

                {file && (
                  <div className="d-flex align-items-center mb-3 p-2 bg-light rounded">
                    <div className="flex-grow-1">
                      <strong>{file.name}</strong> ({Math.round(file.size / 1024)} KB)
                    </div>
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="text-danger"
                      onClick={handleRemoveFile}
                      disabled={uploading}
                    >
                      <FaTimes />
                    </Button>
                  </div>
                )}

                <Button 
                  variant="primary" 
                  type="submit" 
                  disabled={!file || uploading}
                  className="mt-2"
                >
                  {uploading ? (
                    <>
                      <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <FaFileUpload className="me-1" /> Upload Tasks
                    </>
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>

          {success && <Alert variant="success">{success}</Alert>}
          {error && <Alert variant="danger">{error}</Alert>}
        </Col>

        <Col md={4}>
          <Card>
            <Card.Body>
              <Card.Title>Instructions</Card.Title>
              <div className="card-text">
                <p><strong>File Format:</strong> CSV or Excel file with the following columns:</p>
                <ul className="mt-2 mb-3">
                  <li><code>userId</code> (required) - ID of the user to assign the task to</li>
                  <li><code>title</code> (required) - Title of the task</li>
                  <li><code>description</code> - Detailed description of the task</li>
                  <li><code>dueDate</code> - Due date in YYYY-MM-DD format</li>
                  <li><code>priority</code> - Priority level (high, medium, low)</li>
                </ul>
                <div className="mt-3">
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={downloadTemplate}
                  >
                    <FaDownload className="me-1" /> Download Template
                  </Button>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {previewData.length > 0 && (
        <Card className="mt-4">
          <Card.Header>File Preview (First 5 Rows)</Card.Header>
          <Card.Body>
            <div className="table-responsive">
              <Table striped bordered hover size="sm">
                <thead>
                  <tr>
                    {previewData[0]?.data.map((header, index) => (
                      <th key={index}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewData.slice(1).map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.data.map((cell, cellIndex) => (
                        <td key={cellIndex}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <div className="text-muted small mt-2">
              Showing first 5 rows of the file
            </div>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
};

export default UploadTasks;
