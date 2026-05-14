import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const WebSocketContext = createContext();

export const useWebSocket = () => useContext(WebSocketContext);

export const WebSocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const socketRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const wsUrl = process.env.REACT_APP_WS_URL || 'ws://localhost:5000';
    socketRef.current = new WebSocket(wsUrl);

    socketRef.current.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      
      // Join user's room
      socketRef.current.send(JSON.stringify({
        type: 'join',
        userId: user.id
      }));
    };

    socketRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'notification':
          // Show toast notification
          toast.info(data.message, {
            position: 'top-right',
            autoClose: 5000
          });
          
          // Add to notification list
          setNotifications(prev => [data, ...prev].slice(0, 50));
          break;
          
        case 'property-viewer-count':
          // Update viewer count for property
          if (data.propertyId) {
            window.dispatchEvent(new CustomEvent('viewerCountUpdate', {
              detail: { propertyId: data.propertyId, count: data.count }
            }));
          }
          break;
          
        case 'booking-update':
          toast.success(`Booking ${data.status}: ${data.message}`);
          break;
          
        case 'chat-message':
          toast.info(`New message from ${data.senderName}`);
          break;
          
        default:
          console.log('Unknown WebSocket message:', data);
      }
    };

    socketRef.current.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      
      // Attempt to reconnect after 5 seconds
      setTimeout(() => {
        if (!socketRef.current || socketRef.current.readyState === WebSocket.CLOSED) {
          console.log('Attempting WebSocket reconnection...');
          // Reconnection logic would go here
        }
      }, 5000);
    };

    socketRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [user]);

  const sendMessage = (type, data) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type, ...data }));
    }
  };

  const markAsRead = (notificationId) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <WebSocketContext.Provider value={{
      isConnected,
      notifications,
      sendMessage,
      markAsRead,
      clearNotifications
    }}>
      {children}
    </WebSocketContext.Provider>
  );
};