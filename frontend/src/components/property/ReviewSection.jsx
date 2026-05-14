import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import styles from './ReviewSection.module.css';

const ReviewSection = ({ propertyId }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    fetchReviews();
  }, [propertyId]);

  const fetchReviews = async () => {
    try {
      const response = await fetch(`/api/properties/${propertyId}/reviews`);
      const data = await response.json();
      setReviews(data.data);
      
      const avg = data.data.reduce((sum, r) => sum + r.rating, 0) / data.data.length;
      setAverageRating(avg || 0);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to leave a review');
      return;
    }

    try {
      const response = await fetch(`/api/properties/${propertyId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ rating, comment })
      });

      if (response.ok) {
        setRating(0);
        setComment('');
        fetchReviews();
      }
    } catch (error) {
      console.error('Failed to submit review:', error);
    }
  };

  const StarRating = ({ rating, onRate, onHover, hoverRating }) => {
    return (
      <div className={styles.stars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`${styles.star} ${star <= (hoverRating || rating) ? styles.filled : ''}`}
            onClick={() => onRate(star)}
            onMouseEnter={() => onHover(star)}
            onMouseLeave={() => onHover(0)}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  if (loading) {
    return <div>Loading reviews...</div>;
  }

  return (
    <div className={styles.reviewSection}>
      <div className={styles.header}>
        <h3>Reviews</h3>
        <div className={styles.summary}>
          <div className={styles.averageRating}>
            <span className={styles.ratingValue}>{averageRating.toFixed(1)}</span>
            <span className={styles.ratingStars}>
              {'★'.repeat(Math.round(averageRating))}
              {'☆'.repeat(5 - Math.round(averageRating))}
            </span>
            <span className={styles.reviewCount}>({reviews.length} reviews)</span>
          </div>
        </div>
      </div>

      <div className={styles.reviewsList}>
        {reviews.map(review => (
          <div key={review.id} className={styles.reviewCard}>
            <div className={styles.reviewHeader}>
              <div className={styles.reviewer}>
                <div className={styles.avatar}>
                  {review.user?.fullName?.charAt(0)}
                </div>
                <div>
                  <div className={styles.reviewerName}>{review.user?.fullName}</div>
                  <div className={styles.reviewDate}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className={styles.reviewRating}>
                {'★'.repeat(review.rating)}
                {'☆'.repeat(5 - review.rating)}
              </div>
            </div>
            <p className={styles.reviewComment}>{review.comment}</p>
          </div>
        ))}
      </div>

      {user && (
        <form onSubmit={handleSubmitReview} className={styles.reviewForm}>
          <h4>Write a Review</h4>
          <div className={styles.formGroup}>
            <label>Your Rating</label>
            <StarRating 
              rating={rating}
              onRate={setRating}
              onHover={setHoverRating}
              hoverRating={hoverRating}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Your Comment</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows="4"
              placeholder="Share your experience..."
              required
            />
          </div>
          <button type="submit" className={styles.submitBtn}>
            Submit Review
          </button>
        </form>
      )}
    </div>
  );
};

export default ReviewSection;