import React, { useState } from 'react';
import styles from './ImageGallery.module.css';

const ImageGallery = ({ images, title }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!images || images.length === 0) {
    return <div className={styles.placeholder}>No images available</div>;
  }

  const nextImage = () => {
    setSelectedIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <>
      <div className={styles.gallery}>
        <div className={styles.mainImage}>
          <img 
            src={images[selectedIndex]} 
            alt={`${title} - ${selectedIndex + 1}`}
            onClick={() => setIsFullscreen(true)}
          />
          <button className={styles.prevBtn} onClick={prevImage}>❮</button>
          <button className={styles.nextBtn} onClick={nextImage}>❯</button>
        </div>

        <div className={styles.thumbnailStrip}>
          {images.map((img, idx) => (
            <div
              key={idx}
              className={`${styles.thumbnail} ${idx === selectedIndex ? styles.active : ''}`}
              onClick={() => setSelectedIndex(idx)}
            >
              <img src={img} alt={`Thumbnail ${idx + 1}`} />
            </div>
          ))}
        </div>
      </div>

      {isFullscreen && (
        <div className={styles.fullscreen} onClick={() => setIsFullscreen(false)}>
          <img src={images[selectedIndex]} alt={title} />
          <button className={styles.closeFullscreen}>✕</button>
        </div>
      )}
    </>
  );
};

export default ImageGallery;