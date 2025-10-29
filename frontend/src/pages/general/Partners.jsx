import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../../styles/partners.css'

const Partners = () => {
  const [partners, setPartners] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Fetch food partners from backend
    const fetchPartners = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/food-partners', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        })
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setPartners(data)
        setLoading(false)
      } catch (err) {
        setError(err.name === 'TypeError' ? 'Unable to connect to server. Please check your internet connection.' : err.message)
        setLoading(false)
      }
    }
    fetchPartners()
  }, [])

  if (loading) {
    return (
      <div className="partners-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading partners...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="partners-page">
        <div className="error-state">
          <p>Error: {error}</p>
        </div>
      </div>
    )
  }
  if (loading) {
    return (
      <div className="partners-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading partners...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="partners-page">
      <h1>Food Partners</h1>
      <div className="partners-list">
        {partners.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🍽️</div>
            <p>No partners yet.</p>
          </div>
        ) : (
          partners.map((partner) => (
            <div key={partner._id} className="partner-card">
              <h2>{partner.name}</h2>
              <p>{partner.description}</p>
              <Link to={`/food-partner/${partner._id}`} className="reel-btn">Visit Store</Link>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Partners
