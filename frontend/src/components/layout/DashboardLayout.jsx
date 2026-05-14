import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useWebSocket } from '../../contexts/WebSocketContext';
import styles from './DashboardLayout.module.css';

const DashboardLayout = ({ children, userRole, userName }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const { isConnected, notifications, markAsRead } = useWebSocket();
  const navigate = useNavigate();

  const getMenuItems = () => {
    const menus = {
      renter: [
        { icon: '🏠', label: 'Dashboard', path: '/renter/dashboard' },
        { icon: '❤️', label: 'Saved Properties', path: '/renter/saved' },
        { icon: '📅', label: 'My Bookings', path: '/renter/bookings' },
        { icon: '💬', label: 'Messages', path: '/renter/messages' },
        { icon: '👤', label: 'Profile', path: '/renter/profile' }
      ],
      seller: [
        { icon: '📊', label: 'Dashboard', path: '/seller/dashboard' },
        { icon: '🏪', label: 'My Properties', path: '/seller/properties' },
        { icon: '➕', label: 'Add Property', path: '/seller/properties/add' },
        { icon: '💰', label: 'Earnings', path: '/seller/earnings' },
        { icon: '📋', label: 'Bookings', path: '/seller/bookings' },
        { icon: '👤', label: 'Profile', path: '/seller/profile' }
      ],
      buyer: [
        { icon: '🏠', label: 'Dashboard', path: '/buyer/dashboard' },
        { icon: '❤️', label: 'Saved', path: '/buyer/saved' },
        { icon: '📜', label: 'Purchase History', path: '/buyer/purchases' },
        { icon: '💬', label: 'Messages', path: '/buyer/messages' },
        { icon: '👤', label: 'Profile', path: '/buyer/profile' }
      ],
      admin: [
        { icon: '📊', label: 'Dashboard', path: '/admin/dashboard' },
        { icon: '👥', label: 'User Management', path: '/admin/users' },
        { icon: '🏠', label: 'Properties', path: '/admin/properties' },
        { icon: '📋', label: 'Audit Logs', path: '/admin/audit-logs' },
        { icon: '⚙️', label: 'Settings', path: '/admin/settings' }
      ]
    };
    return menus[userRole] || menus.renter;
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className={styles.dashboardLayout}>
      {/* Mobile Header */}
      <div className={styles.mobileHeader}>
        <button onClick={() => setSidebarOpen(true)} className={styles.menuBtn}>
          ☰
        </button>
        <div className={styles.logo}>HomeRental</div>
        <div className={styles.headerIcons}>
          <div className={styles.notificationIcon}>
            🔔
            {unreadCount > 0 && (
              <span className={styles.badge}>{unreadCount}</span>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : ''}`}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>🏠 HomeRental</div>
          <button 
            className={styles.closeBtn}
            onClick={() => setSidebarOpen(false)}
          >
            ✕
          </button>
        </div>

        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            {userName?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className={styles.userDetails}>
            <div className={styles.userName}>{userName}</div>
            <div className={styles.userRole}>{userRole}</div>
          </div>
          <div className={`${styles.status} ${isConnected ? styles.online : styles.offline}`}>
            {isConnected ? '● Online' : '○ Offline'}
          </div>
        </div>

        <nav className={styles.nav}>
          {getMenuItems().map((item, index) => (
            <Link
              key={index}
              to={item.path}
              className={styles.navLink}
              onClick={() => setSidebarOpen(false)}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span className={styles.navLabel}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className={styles.mainContent}>
        <div className={styles.contentHeader}>
          <h1>Welcome back!</h1>
          <div className={styles.headerActions}>
            <div className={styles.notificationDropdown}>
              <button className={styles.notificationBtn}>
                🔔
                {unreadCount > 0 && (
                  <span className={styles.badge}>{unreadCount}</span>
                )}
              </button>
            </div>
          </div>
        </div>
        <div className={styles.content}>
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;