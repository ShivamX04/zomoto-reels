import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import '../../styles/auth.css'
import '../../styles/reels.css'
import ReelFeed from '../../components/ReelFeed'

const Home = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [ videos, setVideos ] = useState([])
    const [ loading, setLoading ] = useState(true)
    const [ selectedVideoId, setSelectedVideoId ] = useState(null)
    // Autoplay behavior is handled inside ReelFeed

    useEffect(() => {
        if (location.state?.selectedVideo) {
            setSelectedVideoId(location.state.selectedVideo)
        }
    }, [location.state])

    useEffect(() => {
        const token = localStorage.getItem('token') || 'test-token';
        axios.get("http://localhost:3000/api/food", {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
            .then(response => {
                console.log(response.data);
                setVideos(response.data.foodItems)
                setLoading(false)
            })
            .catch((error) => {
                if (error.response && error.response.status === 401) {
                    navigate('/user/login');
                }
                setLoading(false)
            })
    }, [navigate])

    // Using local refs within ReelFeed; keeping map here for dependency parity if needed

    async function likeVideo(item) {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                console.error("No token found, user not authenticated");
                return;
            }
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
        <ReelFeed
            items={videos}
            onLike={likeVideo}
            onSave={saveVideo}
            emptyMessage="No videos available."
            loading={loading}
            selectedVideoId={selectedVideoId}
        />
    )
}

export default Home