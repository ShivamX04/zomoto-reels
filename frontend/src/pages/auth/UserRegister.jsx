import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/auth.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const UserRegister = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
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
        const formText = `First Name: ${formData.firstName}\nLast Name: ${formData.lastName}\nEmail: ${formData.email}\nPassword: ${formData.password}`;
        copyToClipboard(formText);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const response = await axios.post("http://localhost:3000/api/auth/user/register", {
            fullName: formData.firstName + " " + formData.lastName,
            email: formData.email,
            password: formData.password
        },
        {
            withCredentials: true
        })

        console.log(response.data);
        localStorage.setItem('userType', 'user');
        localStorage.setItem('userId', response.data.user._id);
        localStorage.setItem('token', response.data.token);
        navigate("/")

    };
  return (
    <div className="auth-page-wrapper">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">Z</div>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join as a user to discover amazing food</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName" className="form-label">
                First Name
              </label>
              <div className="input-with-copy">
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="First name"
                  required
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(formData.firstName)}
                  className="copy-btn"
                  title="Copy First Name"
                >
                  📋
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="lastName" className="form-label">
                Last Name
              </label>
              <div className="input-with-copy">
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Last name"
                  required
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(formData.lastName)}
                  className="copy-btn"
                  title="Copy Last Name"
                >
                  📋
                </button>
              </div>
            </div>
          </div>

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
                placeholder="Create a password"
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
            <button type="submit" className="btn btn-primary btn-full">
              Create Account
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
            Already have an account?{' '}
            <Link to="/user/login" className="auth-link">
              Sign in
            </Link>
          </p>
          <p className="account-switch-text">
            Want to partner with us?{' '}
            <Link to="/food-partner/register" className="auth-link">
              Partner Registration
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
export default UserRegister;
