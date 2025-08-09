import React, { useState } from 'react';
import { Card, Container, Row, Col, Image, Button, Form, Alert } from 'react-bootstrap';
import { FaUserEdit, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendarAlt, FaSave, FaLock } from 'react-icons/fa';
import { useAuth } from '../../../context/AuthContext';
import './UserProfile.css';

const UserProfile = () => {
  const { currentUser, updateProfile } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    firstName: currentUser?.name?.split(' ')[0] || '',
    lastName: currentUser?.name?.split(' ').slice(1).join(' ') || '',
    email: currentUser?.email || '',
    phone: '',
    location: '',
    bio: 'Full-stack developer with a passion for creating beautiful and functional web applications.',
  });
  
  // Mock user data - in a real app, this would come from an API
  const userData = {
    ...formData,
    name: `${formData.firstName} ${formData.lastName}`.trim(),
    role: currentUser?.role?.toUpperCase() || 'USER',
    joinDate: 'January 2023',
    phone: formData.phone || '+1 (555) 123-4567',
    location: formData.location || 'San Francisco, CA',
    skills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'CSS3'],
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || 'User')}&background=random`,
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      // In a real app, you would call an API to update the profile
      // await updateProfile({
      //   name: `${formData.firstName} ${formData.lastName}`.trim(),
      //   email: formData.email,
      //   phone: formData.phone,
      //   location: formData.location,
      //   bio: formData.bio
      // });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setEditMode(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({ 
        type: 'danger', 
        text: error.response?.data?.message || 'Failed to update profile. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-4">
      {message.text && (
        <Alert 
          variant={message.type} 
          className="mb-4"
          onClose={() => setMessage({ type: '', text: '' })}
          dismissible
        >
          {message.text}
        </Alert>
      )}
      
      <Row>
        <Col lg={4} className="mb-4">
          <Card className="profile-card h-100">
            <Card.Body className="text-center">
              <div className="position-relative d-inline-block mb-3">
                <Image 
                  src={userData.avatar} 
                  roundedCircle 
                  width={150} 
                  height={150}
                  className="border border-4 border-primary"
                  alt="Profile"
                />
                <Button 
                  variant="primary" 
                  size="sm" 
                  className="position-absolute bottom-0 end-0 rounded-circle"
                  style={{ width: '40px', height: '40px' }}
                  onClick={() => setEditMode(!editMode)}
                >
                  <FaUserEdit />
                </Button>
              </div>
              
              <h4 className="mb-1">{userData.name}</h4>
              <p className="text-muted mb-3">{userData.role}</p>
              
              <div className="d-flex justify-content-center gap-2 mb-3">
                <Button 
                  variant={editMode ? 'outline-secondary' : 'primary'} 
                  size="sm"
                  onClick={() => setEditMode(!editMode)}
                  disabled={loading}
                >
                  {editMode ? 'Cancel' : 'Edit Profile'}
                </Button>
                <Button variant="outline-secondary" size="sm">
                  <FaLock className="me-1" /> Change Password
                </Button>
              </div>
              
              <hr className="my-3" />
              
              <div className="text-start">
                <p className="mb-2">
                  <FaEnvelope className="me-2 text-muted" />
                  <span>{userData.email}</span>
                </p>
                <p className="mb-2">
                  <FaPhone className="me-2 text-muted" />
                  <span>{userData.phone}</span>
                </p>
                <p className="mb-2">
                  <FaMapMarkerAlt className="me-2 text-muted" />
                  <span>{userData.location}</span>
                </p>
                <p className="mb-0">
                  <FaCalendarAlt className="me-2 text-muted" />
                  <span>Member since {userData.joinDate}</span>
                </p>
              </div>
            </Card.Body>
          </Card>
          
          <Card className="mt-4">
            <Card.Header>
              <h6 className="mb-0">Skills</h6>
            </Card.Header>
            <Card.Body>
              <div className="d-flex flex-wrap gap-2">
                {userData.skills.map((skill, index) => (
                  <span key={index} className="badge bg-light text-dark border">
                    {skill}
                  </span>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">About Me</h5>
              {!editMode && (
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={() => setEditMode(true)}
                >
                  <FaUserEdit className="me-1" /> Edit
                </Button>
              )}
            </Card.Header>
            <Card.Body>
              {editMode ? (
                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6} className="mb-3">
                      <Form.Group>
                        <Form.Label>First Name</Form.Label>
                        <Form.Control 
                          type="text" 
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} className="mb-3">
                      <Form.Group>
                        <Form.Label>Last Name</Form.Label>
                        <Form.Control 
                          type="text" 
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={6} className="mb-3">
                      <Form.Group>
                        <Form.Label>Email</Form.Label>
                        <Form.Control 
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6} className="mb-3">
                      <Form.Group>
                        <Form.Label>Phone</Form.Label>
                        <Form.Control 
                          type="tel" 
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Location</Form.Label>
                    <Form.Control 
                      type="text" 
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                    />
                  </Form.Group>
                  
                  <Form.Group className="mb-4">
                    <Form.Label>Bio</Form.Label>
                    <Form.Control 
                      as="textarea" 
                      rows={4} 
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                    />
                  </Form.Group>
                  
                  <div className="d-flex justify-content-end gap-2">
                    <Button 
                      variant="outline-secondary" 
                      onClick={() => setEditMode(false)}
                      disabled={loading}
                    >
                      Cancel
                    </Button>
                    <Button 
                      variant="primary" 
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                          Saving...
                        </>
                      ) : (
                        <>
                          <FaSave className="me-1" /> Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              ) : (
                <>
                  <p>{userData.bio}</p>
                  
                  <h6 className="mt-4 mb-3">Contact Information</h6>
                  <Row>
                    <Col md={6}>
                      <p><strong>Email:</strong> {userData.email}</p>
                      <p><strong>Phone:</strong> {userData.phone}</p>
                    </Col>
                    <Col md={6}>
                      <p><strong>Location:</strong> {userData.location}</p>
                      <p><strong>Member Since:</strong> {userData.joinDate}</p>
                    </Col>
                  </Row>
                </>
              )}
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h5 className="mb-0">Change Password</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Current Password</Form.Label>
                  <Form.Control type="password" placeholder="Enter current password" />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>New Password</Form.Label>
                  <Form.Control type="password" placeholder="Enter new password" />
                </Form.Group>
                
                <Form.Group className="mb-4">
                  <Form.Label>Confirm New Password</Form.Label>
                  <Form.Control type="password" placeholder="Confirm new password" />
                </Form.Group>
                
                <div className="d-flex justify-content-end">
                  <Button variant="primary">Update Password</Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default UserProfile;
