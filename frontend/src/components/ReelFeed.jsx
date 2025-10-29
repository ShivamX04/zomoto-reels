import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

// Reusable feed for vertical reels
// Props:
// - items: Array of video items { _id, video, description, likeCount, savesCount, commentsCount, comments, foodPartner }
// - onLike: (item) => void | Promise<void>
// - onSave: (item) => void | Promise<void>
// - emptyMessage: string
// - loading: boolean
// - selectedVideoId: string (optional) - ID of video to start with
const ReelFeed = ({ items = [], onLike, onSave, emptyMessage = 'No videos yet.', loading = false, selectedVideoId }) => {
  const videoRefs = useRef(new Map())
  const [failedVideos, setFailedVideos] = useState(new Set())

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target
          if (!(video instanceof HTMLVideoElement)) return
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            video.play().catch(() => { /* ignore autoplay errors */ })
          } else {
            video.pause()
          }
        })
      },
      { threshold: [0, 0.25, 0.6, 0.9, 1] }
    )

    videoRefs.current.forEach((vid) => observer.observe(vid))
    return () => observer.disconnect()
  }, [items])

  // Scroll to selected video when selectedVideoId changes
  useEffect(() => {
    if (selectedVideoId) {
      const selectedElement = document.getElementById(`reel-${selectedVideoId}`)
      if (selectedElement) {
        selectedElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }, [selectedVideoId, items])

  const setVideoRef = (id) => (el) => {
    if (!el) { videoRefs.current.delete(id); return }
    videoRefs.current.set(id, el)
  }

  const handleVideoError = (itemId) => {
    setFailedVideos(prev => new Set(prev).add(itemId))
  }

  return (
    <div className="reels-page">
      <div className="reels-feed" role="list">
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading videos...</p>
          </div>
        )}
        {!loading && items.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🍽️</div>
            <p>{emptyMessage}</p>
            <p className="empty-subtitle">Be the first to share a delicious food video!</p>
          </div>
        )}

        {items.map((item) => (
          <section key={item._id} id={`reel-${item._id}`} className="reel" role="listitem">
            {failedVideos.has(item._id) ? (
              <div className="reel-video-error">
                <div className="error-icon">⚠️</div>
                <p>Video unavailable</p>
              </div>
            ) : (
              <video
                ref={setVideoRef(item._id)}
                className="reel-video"
                src={item.video}
                muted
                playsInline
                loop
                preload="metadata"
                onError={() => handleVideoError(item._id)}
              />
            )}

            <div className="reel-overlay">
              <div className="reel-overlay-gradient" aria-hidden="true" />
              {(() => {
                const isFoodPartner = localStorage.getItem('userType') === 'food-partner';
                const partnerId = localStorage.getItem('userId');
                return isFoodPartner ? (
                  <Link className="reel-profile-btn" to={`/food-partner/${partnerId}`} aria-label="My Profile">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </Link>
                ) : null;
              })()}
              <div className="reel-actions">
                <div className="reel-action-group">
                  <button
                    onClick={onLike ? () => onLike(item) : undefined}
                    className={`reel-action ${item.isLiked ? 'liked' : ''}`}
                    aria-label="Like"
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill={item.isLiked ? "red" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-8.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
                    </svg>
                  </button>
                  <div className="reel-action__count">{Number(item.likeCount ?? item.likesCount ?? item.likes ?? 0)}</div>
                </div>

                <div className="reel-action-group">
                  <button
                    className="reel-action"
                    onClick={onSave ? () => onSave(item) : undefined}
                    aria-label="Bookmark"
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
                    </svg>
                  </button>
                  <div className="reel-action__count">{Number(item.savesCount ?? item.bookmarks ?? item.saves ?? 0)}</div>
                </div>

                <div className="reel-action-group">
                  <button className="reel-action" aria-label="Comments">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                    </svg>
                  </button>
                  <div className="reel-action__count">{Number(item.commentsCount ?? (Array.isArray(item.comments) ? item.comments.length : 0))}</div>
                </div>
              </div>

              <div className="reel-content">
                {item.foodPartner && item.foodPartner._id && (
                  <Link className="reel-btn" to={`/food-partner/${item.foodPartner._id}`} aria-label="Visit Store">Visit Store</Link>
                )}
                <p className="reel-description" title={item.description}>{item.description}</p>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

export default ReelFeed