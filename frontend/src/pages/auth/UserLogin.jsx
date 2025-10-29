import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../styles/auth.css';
import axios from 'axios';

const UserLogin = () => {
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

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  const copyAllFormData = () => {
    const formText = `Email: ${formData.email}\nPassword: ${formData.password}`;
    copyToClipboard(formText);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post("http://localhost:3000/api/auth/user/login", {
        email: formData.email,
        password: formData.password
      }, {
        withCredentials: true
      });

      console.log('Login successful:', response.data);
      localStorage.setItem('userType', 'user');
      localStorage.setItem('userId', response.data.user._id);
      localStorage.setItem('token', response.data.token);
      navigate("/");
    } catch (error) {
      console.error('Login error:', error.response?.data?.message || 'Login failed');
      alert(error.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">Z</div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your user account</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <div className="input-with-copy">
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter your email"
                required
              />
              <button
                type="button"
                onClick={() => copyToClipboard(formData.email)}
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
                onClick={() => copyToClipboard(formData.password)}
                className="copy-btn"
                title="Copy Password"
              >
                📋
              </button>
            </div>
          </div>

          <div className="button-row">
            <button type="submit" className="btn btn-primary">
              Sign In
            </button>
            <button
              type="button"
              onClick={copyAllFormData}
              className="btn btn-secondary"
              title="Copy All Form Data"
            >
              📋 Copy All
            </button>
          </div>
        </form>

        <div className="account-switch">
          <p className="account-switch-text">
            Don't have an account?{' '}
            <Link to="/user/register" className="auth-link">
              Sign up
            </Link>
          </p>
          <p className="account-switch-text">
            Are you a food partner?{' '}
            <Link to="/food-partner/login" className="auth-link">
              Partner Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
