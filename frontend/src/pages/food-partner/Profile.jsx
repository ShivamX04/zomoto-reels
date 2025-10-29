import React, { useState, useEffect, use } from 'react'
import '../../styles/profile.css'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

const Profile = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const [ profile, setProfile ] = useState(null)
    const [ videos, setVideos ] = useState([])
    const [ loading, setLoading ] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem('token') || 'test-token';
        axios.get(`http://localhost:3000/api/food-partner/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
            .then(response => {
                setProfile(response.data.foodPartner)
                setVideos(response.data.foodPartner.foodItems)
                setLoading(false)
            })
            .catch(error => {
                console.error('Error fetching profile:', error);
                setLoading(false)
            })
    }, [ id ])

    async function likeVideo(item) {
        try {
            const token = localStorage.getItem('token') || 'test-token';
            const response = await axios.post("http://localhost:3000/api/food/like", { foodId: item._id }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if(response.data.like){
                console.log("Video liked");
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, likeCount: response.data.likeCount, isLiked: true } : v))
            }else{
                console.log("Video unliked");
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, likeCount: response.data.likeCount, isLiked: false } : v))
            }
        } catch (error) {
            console.error("Error liking video:", error.response?.data || error.message);
        }
    }

    async function saveVideo(item) {
        try {
            const token = localStorage.getItem('token') || 'test-token';
            const response = await axios.post("http://localhost:3000/api/food/save", { foodId: item._id }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            console.log("Save response:", response.data);

            if(response.data.save){
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, saveCount: response.data.saveCount } : v))
            }else{
                setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, saveCount: response.data.saveCount } : v))
            }
        } catch (error) {
            console.error("Error saving video:", error.response?.data || error.message);
        }
    }

    return (
        <main className="profile-page">
            <section className="profile-header">
                <div className="profile-meta">

                    <img className="profile-avatar" src={profile?.profileImage || "https://images.unsplash.com/photo-1754653099086-3bddb9346d37?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHw0Nnx8fGVufDB8fHx8fA%3D%3D"} alt="" />

                    <div className="profile-info">
                        <h1 className="profile-pill profile-business" title="Business name">
                            {profile?.name}
                        </h1>
                        <p className="profile-pill profile-address" title="Address">
                            {profile?.address}
                        </p>
                    </div>
                </div>

                <div className="profile-stats" role="list" aria-label="Stats">
                    <div className="profile-stat" role="listitem">
                        <span className="profile-stat-label">videos</span>
                        <span className="profile-stat-value">{videos?.length || 0}</span>
                    </div>
                    <div className="profile-stat" role="listitem">
                        <span className="profile-stat-label">meals served</span>
                        <span className="profile-stat-value">{profile?.mealsServed || 100}</span>
                    </div>
                </div>
            </section>

            <hr className="profile-sep" />

            <section className="profile-grid" aria-label="Videos">
                {videos.map((v) => (
                    <div key={v._id} className="profile-grid-item">
                        <video
                            className="profile-grid-video"
                            style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                            src={v.video}
                            muted
                            playsInline
                            preload="metadata"
                            onClick={() => navigate('/', { state: { selectedVideo: v._id } })}
                        ></video>
                        <div className="profile-video-overlay">
                            <div className="profile-video-actions">
                                <button
                                    className={`reel-action ${v.isLiked ? 'liked' : ''}`}
                                    onClick={(e) => { e.stopPropagation(); likeVideo(v); }}
                                    aria-label="Like"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill={v.isLiked ? "red" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-8.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
                                    </svg>
                                </button>
                                <span className="profile-like-count">{v.likeCount || 0}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </section>
        </main>
    )
}

export default Profile