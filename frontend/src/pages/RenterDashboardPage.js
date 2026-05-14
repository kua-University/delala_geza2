import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');

  :root {
    --cream:#f5f0e8; --cream-dark:#ede5d4;
    --ink:#1a1208; --ink-muted:#6b5a3a; --ink-faint:#8a7a5a;
    --gold:#b8860b; --gold-light:#d4a017; --gold-faint:rgba(184,134,11,0.10);
    --border:rgba(180,140,60,0.18); --border-soft:rgba(180,140,60,0.10);
    --green:#2d7a4f; --green-bg:rgba(45,122,79,0.10);
  }

  .renter-root { min-height:100vh; background:var(--cream); font-family:'DM Sans',sans-serif; color:var(--ink); }

  /* Header */
  .renter-header {
    background:rgba(245,240,232,0.96); backdrop-filter:blur(12px);
    border-bottom:1px solid var(--border-soft); padding:0 48px; height:68px;
    display:flex; align-items:center; justify-content:space-between;
    box-shadow:0 1px 10px rgba(26,18,8,0.05);
  }
  .renter-logo { font-family:'Playfair Display',serif; font-size:22px; font-weight:900; background:linear-gradient(135deg,#b8860b,#8b6914); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
  .renter-nav { display:flex; gap:28px; align-items:center; }
  .renter-nav a { color:var(--ink-muted); text-decoration:none; font-size:13px; font-weight:500; transition:color 0.2s; }
  .renter-nav a:hover { color:var(--gold); }
  .renter-badge { background:var(--gold-faint); border:1px solid var(--border); color:var(--gold); padding:6px 14px; border-radius:20px; font-size:12px; font-weight:600; }
  .renter-logout { background:transparent; border:1px solid var(--border); color:var(--ink-faint); padding:7px 16px; border-radius:3px; cursor:pointer; font-size:12px; font-family:'DM Sans',sans-serif; transition:all 0.2s; }
  .renter-logout:hover { border-color:#b83232; color:#b83232; }

  /* Hero */
  .renter-hero {
    background:var(--ink); padding:64px 48px;
    display:grid; grid-template-columns:1fr auto; align-items:center; gap:40px;
    position:relative; overflow:hidden;
    border-bottom:1px solid rgba(184,134,11,0.12);
  }
  .renter-hero::before {
    content:''; position:absolute; top:-100px; right:-100px;
    width:400px; height:400px; border-radius:50%; background:rgba(184,134,11,0.06);
  }
  .rh-eyebrow { font-size:11px; letter-spacing:3px; text-transform:uppercase; color:var(--gold); margin-bottom:12px; display:block; }
  .rh-title { font-family:'Playfair Display',serif; font-size:42px; font-weight:900; color:var(--cream); line-height:1.1; margin-bottom:10px; }
  .rh-sub { font-size:15px; color:var(--ink-faint); font-weight:300; }

  .rh-action { display:flex; flex-direction:column; gap:10px; position:relative; z-index:1; }
  .rh-btn {
    background:var(--gold); color:var(--ink);
    padding:13px 28px; border:none; border-radius:3px; cursor:pointer;
    font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; letter-spacing:0.5px;
    transition:all 0.2s; text-decoration:none; text-align:center; display:block;
  }
  .rh-btn:hover { background:var(--gold-light); transform:translateY(-1px); }
  .rh-btn-outline {
    background:transparent; color:var(--cream); border:1.5px solid rgba(184,134,11,0.5);
    padding:12px 28px; border-radius:3px; cursor:pointer;
    font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500;
    transition:all 0.2s; text-decoration:none; text-align:center; display:block;
  }
  .rh-btn-outline:hover { border-color:var(--gold); color:var(--gold); }

  /* Stats */
  .renter-stats { display:grid; grid-template-columns:repeat(3,1fr); background:#fff; border-bottom:1px solid var(--border-soft); }
  .rs-item { padding:28px 48px; border-right:1px solid var(--border-soft); }
  .rs-item:last-child { border-right:none; }
  .rs-num { font-family:'Playfair Display',serif; font-size:36px; font-weight:900; color:var(--gold); display:block; }
  .rs-label { font-size:11px; color:var(--ink-faint); letter-spacing:1.5px; text-transform:uppercase; margin-top:2px; }

  /* Cards */
  .renter-body { max-width:1200px; margin:0 auto; padding:48px; display:grid; grid-template-columns:1fr 1fr 1fr; gap:24px; }

  .renter-card { background:#fff; border-radius:6px; overflow:hidden; border:1px solid var(--border-soft); box-shadow:0 2px 12px rgba(26,18,8,0.05); }
  .rc-header { padding:20px 24px; border-bottom:1px solid var(--cream-dark); display:flex; justify-content:space-between; align-items:center; }
  .rc-title { font-family:'Playfair Display',serif; font-size:17px; font-weight:700; color:var(--ink); }
  .rc-count { background:var(--gold-faint); border:1px solid var(--border-soft); color:var(--gold); font-size:12px; font-weight:600; padding:3px 10px; border-radius:10px; }
  .rc-body { padding:20px 24px; min-height:180px; }

  .booking-item { padding:14px 0; border-bottom:1px solid var(--cream-dark); display:flex; gap:14px; align-items:flex-start; }
  .booking-item:last-child { border-bottom:none; }
  .booking-dot { width:8px; height:8px; border-radius:50%; background:var(--gold); flex-shrink:0; margin-top:5px; }
  .booking-name { font-size:14px; font-weight:500; color:var(--ink); }
  .booking-dates { font-size:12px; color:var(--ink-faint); margin-top:2px; }
  .booking-status { font-size:10px; letter-spacing:1px; text-transform:uppercase; background:rgba(45,122,79,0.10); color:#2d7a4f; padding:2px 8px; border-radius:10px; display:inline-block; margin-top:4px; border:1px solid rgba(45,122,79,0.20); }

  .empty-state { display:flex; flex-direction:column; align-items:center; justify-content:center; height:140px; color:var(--ink-faint); text-align:center; }
  .empty-icon { font-size:32px; margin-bottom:10px; opacity:0.5; }
  .empty-txt { font-size:13px; }
  .empty-link { color:var(--gold); text-decoration:none; font-size:12px; margin-top:8px; display:inline-block; font-weight:600; border-bottom:1px solid currentColor; padding-bottom:1px; }

  /* Quick Actions */
  .quick-actions { background:#fff; border-top:1px solid var(--border-soft); padding:40px 48px; }
  .qa-title { font-family:'Playfair Display',serif; font-size:22px; font-weight:700; color:var(--ink); margin-bottom:20px; }
  .qa-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; max-width:680px; }
  .qa-btn {
    background:var(--cream); border:1px solid var(--border); border-radius:4px;
    padding:20px 16px; text-align:center; cursor:pointer; transition:all 0.2s;
    text-decoration:none; color:var(--ink);
  }
  .qa-btn:hover { background:var(--gold); color:var(--cream); border-color:var(--gold); }
  .qa-btn-icon { font-size:24px; display:block; margin-bottom:8px; }
  .qa-btn-label { font-size:12px; font-weight:500; }

  @media(max-width:900px){
    .renter-header { padding:0 20px; }
    .renter-hero { grid-template-columns:1fr; padding:48px 24px; }
    .renter-stats { grid-template-columns:1fr; }
    .rs-item { border-right:none; border-bottom:1px solid var(--border-soft); padding:20px 24px; }
    .renter-body { grid-template-columns:1fr; padding:24px; }
    .quick-actions { padding:32px 24px; }
    .qa-grid { grid-template-columns:1fr 1fr; }
  }
`;
document.head.appendChild(style);

function RenterDashboardPage() {
  const [bookings, setBookings] = useState([]);
  const { user, logout } = useAuth();

  useEffect(() => {
    fetch('http://localhost:5000/api/bookings/my-bookings', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    }).then(r => r.json()).then(d => setBookings(d.data || [])).catch(() => {});
  }, []);

  return (
    <div className="renter-root">
      <header className="renter-header">
        <div className="renter-logo">Delelaገዛ</div>
        <nav className="renter-nav">
          <Link to="/">Home</Link>
          <Link to="/browse">Browse</Link>
          <span className="renter-badge">🏠 {user?.fullName?.split(' ')[0]}</span>
          <button onClick={logout} className="renter-logout">Logout</button>
        </nav>
      </header>

      <div className="renter-hero">
        <div>
          <span className="rh-eyebrow">Renter Dashboard</span>
          <h1 className="rh-title">Welcome home,<br />{user?.fullName?.split(' ')[0]}! 🏡</h1>
          <p className="rh-sub">Manage your bookings, saved properties, and rental history.</p>
        </div>
        <div className="rh-action">
          <Link to="/browse" className="rh-btn">Browse Properties</Link>
          <a href="#bookings" className="rh-btn-outline">My Bookings</a>
        </div>
      </div>

      <div className="renter-stats">
        {[[bookings.length,'Active Bookings'],['0','Saved Properties'],['0','Reviews Given']].map(([n,l]) => (
          <div key={l} className="rs-item">
            <span className="rs-num">{n}</span>
            <span className="rs-label">{l}</span>
          </div>
        ))}
      </div>

      <div className="renter-body" id="bookings">
        <div className="renter-card">
          <div className="rc-header">
            <span className="rc-title">📅 My Bookings</span>
            <span className="rc-count">{bookings.length}</span>
          </div>
          <div className="rc-body">
            {bookings.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">🏠</span>
                <span className="empty-txt">No active bookings yet</span>
                <Link to="/browse" className="empty-link">Browse properties →</Link>
              </div>
            ) : bookings.map(b => (
              <div key={b.id} className="booking-item">
                <div className="booking-dot" />
                <div>
                  <div className="booking-name">{b.property_title}</div>
                  <div className="booking-dates">
                    {new Date(b.start_date).toLocaleDateString()} – {new Date(b.end_date).toLocaleDateString()}
                  </div>
                  <span className="booking-status">Active</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="renter-card">
          <div className="rc-header">
            <span className="rc-title">❤️ Saved</span>
            <span className="rc-count">0</span>
          </div>
          <div className="rc-body">
            <div className="empty-state">
              <span className="empty-icon">💛</span>
              <span className="empty-txt">Tap the heart on any<br />listing to save it here</span>
              <Link to="/browse" className="empty-link">Find properties →</Link>
            </div>
          </div>
        </div>

        <div className="renter-card">
          <div className="rc-header"><span className="rc-title">🔍 Activity</span></div>
          <div className="rc-body">
            <div className="empty-state">
              <span className="empty-icon">📋</span>
              <span className="empty-txt">Your recent searches<br />will appear here</span>
            </div>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <div className="qa-title">Quick Actions</div>
        <div className="qa-grid">
          {[
            { icon:'🔍', label:'Search',   to:'/browse' },
            { icon:'📅', label:'Bookings', to:'#bookings' },
            { icon:'❤️', label:'Saved',    to:'#' },
            { icon:'👤', label:'Profile',  to:'#' },
          ].map(a => (
            <Link key={a.label} to={a.to} className="qa-btn">
              <span className="qa-btn-icon">{a.icon}</span>
              <span className="qa-btn-label">{a.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default RenterDashboardPage;