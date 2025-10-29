import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../styles/auth.css';
import axios from 'axios';

const PartnerRegister = () => {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    restaurantName: '',
    ownerName: '',
    email: '',
    address: '',
    cuisine: '',
    businessLicense: '',
    password: '',
    contact: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async(e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:3000/api/auth/Food-Partner/register",{
        name: formData.restaurantName,
        email: formData.email,
        password: formData.password,
        phone: formData.contact,
        address: formData.address,
        contactName: formData.ownerName
      },{
        withCredentials: true,
      })
      
      console.log(response.data);
      localStorage.setItem('userType', 'food-partner');
      localStorage.setItem('userId', response.data.foodPartner._id);
      localStorage.setItem('token', response.data.token);
      navigate("/create-food");
    } catch (error) {
      console.error("Registration failed:", error.response?.data || error.message);
      alert("Registration failed. Please try again.");
    }
  };

  const cuisineOptions = [
    'Indian', 'Chinese', 'Italian', 'Mexican', 'Thai', 'Japanese', 
    'American', 'Continental', 'South Indian', 'North Indian', 'Fast Food', 'Other'
  ];

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo" style={{ background: 'var(--success)' }}>🍽️</div>
          <h1 className="auth-title">Join as Partner</h1>
          <p className="auth-subtitle">Grow your restaurant business with us</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="restaurantName" className="form-label">
              Restaurant Name
            </label>
            <div className="input-with-copy">
              <input
                type="text"
                id="restaurantName"
                name="restaurantName"
                value={formData.restaurantName}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter restaurant name"
                required
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(formData.restaurantName).then(() => alert('Copied to clipboard!'))}
                className="copy-btn"
                title="Copy Restaurant Name"
              >
                📋
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="ownerName" className="form-label">
              Owner/Manager Name
            </label>
            <div className="input-with-copy">
              <input
                type="text"
                id="ownerName"
                name="ownerName"
                value={formData.ownerName}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter owner/manager name"
                required
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(formData.ownerName).then(() => alert('Copied to clipboard!'))}
                className="copy-btn"
                title="Copy Owner Name"
              >
                📋
              </button>
            </div>
          </div>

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
                placeholder="Enter business email"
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
            <label htmlFor="address" className="form-label">
              Restaurant Address
            </label>
            <div className="input-with-copy">
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter complete restaurant address"
                rows="3"
                required
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(formData.address).then(() => alert('Copied to clipboard!'))}
                className="copy-btn"
                title="Copy Address"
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
                onClick={() => navigator.clipboard.writeText(formData.password).then(() => alert('Copied to clipboard!'))}
                className="copy-btn"
                title="Copy Password"
              >
                📋
              </button>
            </div>
          </div>

          <div className='form-group'>
            <label htmlFor='contact' className='form-label'>
              Contact No.
            </label>
            <div className="input-with-copy">
              <input
                type='tel'
                id='contact'
                name='contact'
                value={formData.contact}
                onChange={handleInputChange}
                className='form-input'
                placeholder='Enter Contact No.'
                required
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(formData.contact).then(() => alert('Copied to clipboard!'))}
                className="copy-btn"
                title="Copy Contact"
              >
                📋
              </button>
            </div>
          </div>

          <div className="button-row">
            <button type="submit" className="btn btn-primary" style={{ background: 'var(--success)', border: '2px solid #b71c1c', borderRadius: '12px' }}>
              Register Restaurant
            </button>
            <button
              type="button"
              onClick={() => {
                const formText = `Restaurant Name: ${formData.restaurantName}\nOwner Name: ${formData.ownerName}\nEmail: ${formData.email}\nAddress: ${formData.address}\nPassword: ${formData.password}\nContact: ${formData.contact}`;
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
            Already have an account?{' '}
            <Link to="/food-partner/login" className="auth-link">
              Partner Login
            </Link>
          </p>
          <p className="account-switch-text">
            Want to order food?{' '}
            <Link to="/user/register" className="auth-link">
              User Registration
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PartnerRegister;
