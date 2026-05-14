import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import styles from './PropertyCard.module.css';

// Lazy loading with Intersection Observer (ASR FR-06)
const LazyImage = ({ src, alt, className }) => {
  const [imageSrc, setImageSrc] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setImageSrc(src);
          observer.unobserve(entry.target);
        }
      });
    });

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [src]);

  return (
    <div ref={imgRef} className={`${className} ${styles.imageContainer}`}>
      {imageSrc && (
        <img
          src={imageSrc}
          alt={alt}
          onLoad={() => setIsLoaded(true)}
          className={`${styles.image} ${isLoaded ? styles.loaded : ''}`}
        />
      )}
      {!isLoaded && <div className={styles.imagePlaceholder}>Loading...</div>}
    </div>
  );
};

const PropertyCard = ({ property, onSave, isSaved }) => {
  const [isHovered, setIsHovered] = useState(false);
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'ETB'
  }).format(property.price);

  return (
    <div
      className={styles.card}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/property/${property.id}`} className={styles.link}>
        <LazyImage
          src={property.images?.[0] || '/placeholder.jpg'}
          alt={property.title}
          className={styles.imageWrapper}
        />
        
        <div className={styles.content}>
          <div className={styles.price}>{formattedPrice} <span>/ month</span></div>
          <h3 className={styles.title}>{property.title}</h3>
          <div className={styles.location}>
            📍 {property.address?.city}, {property.address?.district}
          </div>
          <div className={styles.details}>
            <span>🛏️ {property.bedrooms} beds</span>
            <span>🛁 {property.bathrooms} baths</span>
            <span>📐 {property.area} m²</span>
          </div>
          <div className={styles.rating}>
            ⭐ {property.rating || 'New'} {property.reviewCount && `(${property.reviewCount} reviews)`}
          </div>
        </div>
      </Link>
      
      {onSave && (
        <button
          className={`${styles.saveBtn} ${isSaved ? styles.saved : ''}`}
          onClick={() => onSave(property.id)}
        >
          {isSaved ? '❤️ Saved' : '🤍 Save'}
        </button>
      )}
      
      {isHovered && (
        <div className={styles.quickView}>
          <button className={styles.quickViewBtn}>Quick View</button>
        </div>
      )}
    </div>
  );
};

export default PropertyCard;