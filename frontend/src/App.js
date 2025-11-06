import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './index.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Fetch all tasks
  const fetchTasks = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/tasks`);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  }, []);

  // Fetch tasks on mount and set up polling
  useEffect(() => {
    fetchTasks();
    
    // Poll every 2 seconds to update task statuses
    const interval = setInterval(fetchTasks, 2000);
    
    return () => clearInterval(interval);
  }, [fetchTasks]);

  // Handle file upload
  const handleFileUpload = async (file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Refresh tasks list
      fetchTasks();
      
      setUploading(false);
    } catch (error) {
      console.error('Error uploading file:', error);
      setUploading(false);
      alert('Error uploading image. Please try again.');
    }
  };

  // Handle file input change
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFileUpload(file);
    } else {
      alert('Please select a valid image file');
    }
  };

  // Handle drag and drop
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFileUpload(file);
    } else {
      alert('Please drop a valid image file');
    }
  };

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    return `status-badge status-${status.toLowerCase()}`;
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🖼️ Image Captioning Application</h1>
        <p>Upload images and get AI-generated captions automatically</p>
      </header>

      <section className="upload-section">
        <h2>Upload Image</h2>
        <div
          className={`upload-area ${isDragging ? 'dragover' : ''}`}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-input').click()}
        >
          <div className="upload-icon">📤</div>
          <div className="upload-text">Click to upload or drag and drop</div>
          <div className="upload-hint">Supports JPG, PNG, and other image formats</div>
          <button 
            className="upload-button" 
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : 'Select Image'}
          </button>
        </div>
        <input
          id="file-input"
          type="file"
          accept="image/*"
          className="file-input"
          onChange={handleFileChange}
        />
      </section>

      <section className="tasks-section">
        <div className="tasks-header">
          <h2>Captioning Tasks</h2>
          <button className="refresh-button" onClick={fetchTasks}>
            🔄 Refresh
          </button>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            Loading tasks...
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p>No tasks yet. Upload an image to get started!</p>
          </div>
        ) : (
          <table className="tasks-table">
            <thead>
              <tr>
                <th>Task ID</th>
                <th>Status</th>
                <th>Caption</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>{task.task_id.substring(0, 8)}...</td>
                  <td>
                    <span className={getStatusBadgeClass(task.status)}>
                      {task.status === 'processing' && <span className="spinner"></span>}
                      {task.status.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    {task.caption && (
                      <div className="caption-text">{task.caption}</div>
                    )}
                    {task.error_message && (
                      <div className="error-text">Error: {task.error_message}</div>
                    )}
                    {!task.caption && !task.error_message && (
                      <span style={{ color: '#999' }}>Waiting...</span>
                    )}
                  </td>
                  <td>{formatDate(task.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default App;


