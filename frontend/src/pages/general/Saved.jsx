import React, { useEffect, useState } from 'react'
import '../../styles/reels.css'
import axios from 'axios'
import ReelFeed from '../../components/ReelFeed'

const Saved = () => {
    const [ videos, setVideos ] = useState([])

    useEffect(() => {
        axios.get("http://localhost:3000/api/food/save", {
            headers: {
                'Authorization': 'Bearer test-token'
            }
        })
            .then(response => {
                console.log('Saved foods response:', response.data);
                const savedFoods = response.data.savedFood.map((item) => ({
                    _id: item.food._id,
                    video: item.food.video,
                    description: item.food.description,
                    likeCount: item.food.likeCount,
                    saveCount: item.food.saveCount,
                    commentsCount: item.food.commentsCount || 0,
                    foodPartner: item.food.foodPartner,
                }))
                setVideos(savedFoods)
            })
            .catch(error => {
                console.error('Error fetching saved foods:', error);
                // For testing, if no saved foods, show empty state
                setVideos([])
            })
    }, [])

    const removeSaved = async (item) => {
        try {
            const response = await axios.post("http://localhost:3000/api/food/save", { foodId: item._id }, {
                headers: {
                    'Authorization': 'Bearer test-token'
                }
            })
            console.log('Remove save response:', response.data);
            if (!response.data.save) {
                setVideos((prev) => prev.filter((v) => v._id !== item._id))
            }
        } catch (error) {
            console.error('Error removing saved food:', error);
        }
    }

    return (
        <ReelFeed
            items={videos}
            onSave={removeSaved}
            emptyMessage="No saved videos yet."
        />
    )
}

export default Saved