import React, { createContext, useContext, useEffect, useState } from 'react';
import localforage from 'localforage';

const OfflineContext = createContext();

export const useOffline = () => useContext(OfflineContext);

// Configure localforage for offline storage (ASR FR-03)
localforage.config({
  name: 'HomeRentalPlatform',
  storeName: 'offline_data',
  description: 'Offline storage for saved properties'
});

export const OfflineProvider = ({ children }) => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [savedProperties, setSavedProperties] = useState([]);
  const [pendingActions, setPendingActions] = useState([]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      syncPendingActions();
    };
    
    const handleOffline = () => {
      setIsOffline(true);
      toast.warning('You are offline. Some features may be limited.');
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    loadSavedProperties();
    loadPendingActions();
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadSavedProperties = async () => {
    try {
      const saved = await localforage.getItem('savedProperties');
      if (saved) setSavedProperties(saved);
    } catch (error) {
      console.error('Failed to load saved properties:', error);
    }
  };

  const loadPendingActions = async () => {
    try {
      const actions = await localforage.getItem('pendingActions');
      if (actions) setPendingActions(actions);
    } catch (error) {
      console.error('Failed to load pending actions:', error);
    }
  };

  const savePropertyOffline = async (property) => {
    try {
      const updated = [...savedProperties, property];
      await localforage.setItem('savedProperties', updated);
      setSavedProperties(updated);
      toast.success('Property saved for offline viewing');
    } catch (error) {
      console.error('Failed to save property offline:', error);
    }
  };

  const removePropertyOffline = async (propertyId) => {
    try {
      const updated = savedProperties.filter(p => p.id !== propertyId);
      await localforage.setItem('savedProperties', updated);
      setSavedProperties(updated);
    } catch (error) {
      console.error('Failed to remove property:', error);
    }
  };

  const queueAction = async (action) => {
    const newAction = {
      ...action,
      id: Date.now(),
      queuedAt: new Date()
    };
    
    const updated = [...pendingActions, newAction];
    await localforage.setItem('pendingActions', updated);
    setPendingActions(updated);
    
    toast.info('Action queued for when you are back online');
  };

  const syncPendingActions = async () => {
    if (pendingActions.length === 0) return;
    
    toast.info(`Syncing ${pendingActions.length} pending actions...`);
    
    for (const action of pendingActions) {
      try {
        await executeAction(action);
        // Remove action after successful sync
        const updated = pendingActions.filter(a => a.id !== action.id);
        await localforage.setItem('pendingActions', updated);
        setPendingActions(updated);
      } catch (error) {
        console.error(`Failed to sync action ${action.id}:`, error);
      }
    }
    
    toast.success('All pending actions synced!');
  };

  const executeAction = async (action) => {
    // Implement API call based on action type
    switch (action.type) {
      case 'book_property':
        await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.data)
        });
        break;
      case 'send_message':
        await fetch('/api/chat/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.data)
        });
        break;
      default:
        console.warn('Unknown action type:', action.type);
    }
  };

  const getSavedProperty = (propertyId) => {
    return savedProperties.find(p => p.id === propertyId);
  };

  return (
    <OfflineContext.Provider value={{
      isOffline,
      savedProperties,
      pendingActions: pendingActions.length,
      savePropertyOffline,
      removePropertyOffline,
      getSavedProperty,
      queueAction,
      syncPendingActions
    }}>
      {children}
    </OfflineContext.Provider>
  );
};