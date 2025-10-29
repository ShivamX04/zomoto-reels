import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../styles/auth.css';
import axios from 'axios';

const PartnerLogin = () => {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:3000/api/auth/Food-Partner/login", {
        email: formData.email,
        password: formData.password,
      }, { 
        withCredentials: true 
      });
      
      console.log('Partner login successful:', response.data);
      localStorage.setItem('userType', 'food-partner');
      localStorage.setItem('userId', response.data.foodPartner._id);
      localStorage.setItem('token', response.data.token);
      navigate("/create-food");
    } catch (error) {
      console.error("Login failed:", error.response?.data || error.message);
      alert("Login failed. Please check your credentials and try again.");
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo" style={{ background: 'var(--success)' }}>🍽️</div>
          <h1 className="auth-title">Partner Portal</h1>
          <p className="auth-subtitle">Access your restaurant dashboard</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Business Email
            </label>
            <div className="input-with-copy">
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter your business email"
                required
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(formData.email).then(() => alert('Copied to clipboard!'))}
                className="copy-btn"
                title="Copy Email"
              >
                📋
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="input-with-copy">
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(formData.password).then(() => alert('Copied to clipboard!'))}
                className="copy-btn"
                title="Copy Password"
              >
                📋
              </button>
            </div>
          </div>

          <div className="button-row">
            <button type="submit" className="btn btn-primary" style={{ background: 'var(--success)', border: '2px solid #b71c1c', borderRadius: '12px' }}>
              Access Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                const formText = `Email: ${formData.email}\nPassword: ${formData.password}`;
                navigator.clipboard.writeText(formText).then(() => alert('Copied to clipboard!'));
              }}
              className="btn btn-secondary"
              title="Copy All Form Data"
            >
              📋 Copy All
            </button>
          </div>
        </form>

        <div className="account-switch">
          <p className="account-switch-text">
            New to our platform?{' '}
            <Link to="/food-partner/register" className="auth-link">
              Register your restaurant
            </Link>
          </p>
          <p className="account-switch-text">
            Looking for food?{' '}
            <Link to="/user/login" className="auth-link">
              User Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PartnerLogin;
