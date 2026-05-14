import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useOffline } from '../../contexts/OfflineContext';
import styles from './BookingModal.module.css';

const BookingModal = ({ property, onClose, onSuccess }) => {
  const { user } = useAuth();
  const { isOffline, queueAction } = useOffline();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [guests, setGuests] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('telebirr');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const calculateTotal = () => {
    if (!startDate || !endDate) return property.price;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return property.price * days;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const bookingData = {
      propertyId: property.id,
      startDate,
      endDate,
      guests,
      totalAmount: calculateTotal(),
      paymentMethod
    };

    try {
      if (isOffline) {
        // Queue for later sync (ASR FR-03)
        await queueAction({
          type: 'book_property',
          data: bookingData
        });
        onSuccess();
      } else {
        const response = await fetch('/api/bookings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Idempotency-Key': `${user.id}-${Date.now()}` // Idempotent consumer (ASR BK-05)
          },
          body: JSON.stringify(bookingData)
        });

        if (response.ok) {
          const booking = await response.json();
          
          // Redirect to payment
          if (paymentMethod !== 'cash') {
            window.location.href = booking.paymentUrl;
          } else {
            onSuccess();
          }
        } else {
          const errorData = await response.json();
          setError(errorData.message || 'Booking failed');
        }
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];
  const total = calculateTotal();

  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2>Book {property.title}</h2>
          <button onClick={onClose} className={styles.closeBtn}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.priceBreakdown}>
            <div className={styles.priceRow}>
              <span>ETB {property.price.toLocaleString()} × nights</span>
              <span>ETB {total.toLocaleString()}</span>
            </div>
            <div className={styles.priceRow}>
              <span>Service fee</span>
              <span>ETB {Math.floor(total * 0.1).toLocaleString()}</span>
            </div>
            <div className={`${styles.priceRow} ${styles.total}`}>
              <strong>Total (ETB)</strong>
              <strong>ETB {Math.floor(total * 1.1).toLocaleString()}</strong>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Start Date *</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              min={minDate}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>End Date *</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || minDate}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Number of Guests</label>
            <input
              type="number"
              value={guests}
              onChange={(e) => setGuests(Math.max(1, parseInt(e.target.value)))}
              min="1"
              max={property.bedrooms * 2}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Payment Method *</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="telebirr">Telebirr</option>
              <option value="chapa">Chapa</option>
              <option value="card">Credit/Debit Card</option>
              <option value="cash">Cash (on arrival)</option>
            </select>
          </div>

          {error && <div className={styles.error}>{error}</div>}

          {isOffline && (
            <div className={styles.offlineWarning}>
              ⚠️ You are offline. This booking will be processed when you're back online.
            </div>
          )}

          <div className={styles.modalActions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>
              Cancel
            </button>
            <button type="submit" disabled={loading} className={styles.confirmBtn}>
              {loading ? 'Processing...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;