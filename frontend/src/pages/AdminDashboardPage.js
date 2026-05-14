import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// ADMIN — Warm cream command center. Authoritative yet cohesive with the site.
const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

  :root {
    --cream:#f5f0e8; --cream-dark:#ede5d4; --cream-deep:#e0d5c0;
    --ink:#1a1208; --ink-soft:#3a2e1a; --ink-muted:#6b5a3a; --ink-faint:#8a7a5a;
    --gold:#b8860b; --gold-light:#d4a017; --gold-faint:rgba(184,134,11,0.10);
    --border:rgba(180,140,60,0.18); --border-soft:rgba(180,140,60,0.10);
    --green:#2d7a4f; --green-bg:rgba(45,122,79,0.10);
    --red:#b83232;   --red-bg:rgba(184,50,50,0.10);
    --blue:#2a5f8f;  --blue-bg:rgba(42,95,143,0.10);
  }

  .admin-root { min-height:100vh; background:var(--cream); font-family:'DM Sans',sans-serif; color:var(--ink); display:flex; flex-direction:column; }

  /* ── Header ── */
  .admin-header {
    background:var(--ink); border-bottom:1px solid rgba(184,134,11,0.20);
    padding:0 40px; height:64px;
    display:flex; align-items:center; justify-content:space-between; flex-shrink:0;
  }
  .admin-logo { font-family:'Playfair Display',serif; font-size:22px; font-weight:900; color:var(--gold); }
  .admin-nav { display:flex; gap:24px; align-items:center; }
  .admin-nav a { color:var(--ink-faint); text-decoration:none; font-size:13px; transition:color 0.2s; }
  .admin-nav a:hover { color:var(--gold); }
  .admin-badge {
    background:rgba(184,134,11,0.12); border:1px solid rgba(184,134,11,0.28); color:var(--gold);
    padding:5px 14px; border-radius:2px; font-size:11px; font-weight:600; letter-spacing:1px;
    text-transform:uppercase; font-family:'JetBrains Mono',monospace;
  }
  .admin-logout {
    background:transparent; border:1px solid rgba(255,255,255,0.12); color:var(--ink-faint);
    padding:6px 14px; border-radius:2px; cursor:pointer; font-size:12px;
    font-family:'DM Sans',sans-serif; transition:all 0.2s;
  }
  .admin-logout:hover { border-color:var(--red); color:var(--red); }

  /* ── Layout ── */
  .admin-layout { display:flex; flex:1; }

  /* ── Sidebar ── */
  .admin-sidebar {
    width:224px; background:#fff; border-right:1px solid var(--border-soft);
    padding:32px 0; flex-shrink:0; position:sticky; top:0; height:calc(100vh - 64px); overflow-y:auto;
  }
  .asb-section { padding:0 16px; margin-bottom:32px; }
  .asb-label { font-size:9px; letter-spacing:3px; text-transform:uppercase; color:var(--gold); margin-bottom:10px; display:block; font-family:'JetBrains Mono',monospace; font-weight:500; padding:0 8px; }
  .asb-item {
    display:flex; align-items:center; gap:10px; padding:9px 12px; border-radius:3px; cursor:pointer;
    font-size:13px; color:var(--ink-muted); transition:all 0.2s; margin-bottom:2px; font-weight:500;
  }
  .asb-item:hover { background:var(--gold-faint); color:var(--ink); }
  .asb-item.active { background:var(--gold-faint); color:var(--gold); border-left:2px solid var(--gold); border-radius:0 3px 3px 0; }
  .asb-icon { font-size:15px; width:20px; text-align:center; }

  /* ── Main ── */
  .admin-main { flex:1; padding:40px; overflow:auto; background:var(--cream); }

  /* ── KPI cards ── */
  .admin-kpi { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:36px; }
  .kpi-card {
    background:#fff; border:1px solid var(--border-soft); border-radius:4px; padding:24px;
    position:relative; overflow:hidden; transition:box-shadow 0.2s;
  }
  .kpi-card:hover { box-shadow:0 6px 24px rgba(26,18,8,0.08); }
  .kpi-card::before {
    content:''; position:absolute; top:0; left:0; right:0; height:2px;
    background:linear-gradient(90deg,var(--gold),transparent);
  }
  .kpi-label { font-size:9px; letter-spacing:2.5px; text-transform:uppercase; color:var(--ink-faint); margin-bottom:12px; display:block; font-family:'JetBrains Mono',monospace; }
  .kpi-num { font-size:36px; font-weight:700; color:var(--gold); display:block; font-family:'JetBrains Mono',monospace; }
  .kpi-sub { font-size:11px; color:var(--ink-faint); margin-top:6px; }

  /* ── Panel ── */
  .admin-panel { background:#fff; border:1px solid var(--border-soft); border-radius:4px; overflow:hidden; }
  .ap-header { padding:20px 24px; border-bottom:1px solid var(--cream-dark); display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; }
  .ap-title { font-family:'Playfair Display',serif; font-size:18px; font-weight:700; color:var(--ink); }
  .ap-count { font-family:'JetBrains Mono',monospace; font-size:12px; color:var(--gold); background:var(--gold-faint); padding:3px 10px; border-radius:2px; border:1px solid var(--border-soft); }
  .ap-search {
    background:var(--cream); border:1px solid var(--border); border-radius:2px;
    padding:7px 12px; color:var(--ink); font-size:12px; font-family:'DM Sans',sans-serif; outline:none; transition:border-color 0.2s; min-width:180px;
  }
  .ap-search::placeholder { color:var(--ink-faint); }
  .ap-search:focus { border-color:var(--gold); }

  /* ── Table ── */
  .admin-table { width:100%; border-collapse:collapse; }
  .at-th {
    text-align:left; padding:12px 16px; font-size:9px; letter-spacing:2.5px;
    text-transform:uppercase; color:var(--gold); border-bottom:1px solid var(--border-soft);
    font-family:'JetBrains Mono',monospace; font-weight:500; background:rgba(184,134,11,0.03);
  }
  .at-td { padding:13px 16px; font-size:13px; border-bottom:1px solid var(--cream-dark); color:var(--ink); }
  .at-tr { transition:background 0.15s; }
  .at-tr:hover { background:rgba(184,134,11,0.03); }
  .at-tr:last-child .at-td { border-bottom:none; }
  .at-mono { font-family:'JetBrains Mono',monospace; font-size:12px; color:var(--ink-muted); }

  /* Role chips */
  .role-chip { font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:600; padding:3px 9px; border-radius:2px; letter-spacing:0.5px; text-transform:uppercase; }
  .role-chip.admin   { background:var(--gold-faint);   color:var(--gold);  border:1px solid rgba(184,134,11,0.25); }
  .role-chip.seller  { background:rgba(180,100,10,0.10); color:#b46410; border:1px solid rgba(180,100,10,0.25); }
  .role-chip.buyer   { background:var(--green-bg);      color:var(--green); border:1px solid rgba(45,122,79,0.25); }
  .role-chip.renter  { background:var(--blue-bg);       color:var(--blue);  border:1px solid rgba(42,95,143,0.25); }

  .verified-yes { color:var(--green); font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; }
  .verified-no  { color:var(--red);   font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; }

  /* Status chips (properties / bookings) */
  .status-chip { font-size:10px; font-weight:600; padding:3px 9px; border-radius:2px; text-transform:uppercase; letter-spacing:0.5px; font-family:'JetBrains Mono',monospace; }
  .status-chip.active    { background:var(--green-bg); color:var(--green); border:1px solid rgba(45,122,79,0.25); }
  .status-chip.inactive  { background:var(--red-bg);   color:var(--red);   border:1px solid rgba(184,50,50,0.25); }
  .status-chip.pending   { background:var(--gold-faint);color:var(--gold);  border:1px solid rgba(184,134,11,0.25); }
  .status-chip.confirmed { background:var(--blue-bg);  color:var(--blue);  border:1px solid rgba(42,95,143,0.25); }

  .no-records { text-align:center; padding:48px; color:var(--ink-faint); font-family:'JetBrains Mono',monospace; font-size:12px; letter-spacing:2px; text-transform:uppercase; }

  /* ── Settings panels ── */
  .settings-grid { display:grid; grid-template-columns:1fr 1fr; gap:24px; }
  .settings-section {
    background:#fff; border:1px solid var(--border-soft); border-radius:4px; padding:28px; position:relative;
  }
  .settings-section::before { content:''; position:absolute; top:0; left:0; right:0; height:2px; background:linear-gradient(90deg,var(--gold),transparent); border-radius:4px 4px 0 0; }
  .ss-title { font-family:'Playfair Display',serif; font-size:17px; font-weight:700; color:var(--ink); margin-bottom:20px; }
  .ss-row { display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid var(--cream-dark); }
  .ss-row:last-child { border-bottom:none; }
  .ss-row-label { font-size:13px; color:var(--ink-soft); font-weight:500; }
  .ss-row-val { font-size:13px; color:var(--ink-muted); font-family:'JetBrains Mono',monospace; }
  .ss-toggle {
    width:40px; height:22px; border-radius:11px; background:var(--gold); border:none; cursor:pointer; position:relative; transition:background 0.2s;
  }
  .ss-toggle::after { content:''; position:absolute; top:3px; right:4px; width:16px; height:16px; border-radius:50%; background:#fff; }
  .ss-toggle.off { background:var(--cream-deep); }
  .ss-toggle.off::after { right:auto; left:4px; }
  .ss-input {
    padding:8px 12px; border:1px solid var(--border); border-radius:2px; background:var(--cream);
    font-size:13px; font-family:'DM Sans',sans-serif; color:var(--ink); outline:none; width:200px; transition:border-color 0.2s;
  }
  .ss-input:focus { border-color:var(--gold); }
  .ss-btn {
    padding:9px 20px; background:var(--ink); color:var(--cream); border:none; border-radius:2px;
    font-size:12px; font-weight:600; letter-spacing:1px; text-transform:uppercase; cursor:pointer; transition:background 0.2s; font-family:'DM Sans',sans-serif;
  }
  .ss-btn:hover { background:var(--gold); color:var(--ink); }
  .ss-btn.danger { background:var(--red-bg); color:var(--red); border:1px solid rgba(184,50,50,0.25); }
  .ss-btn.danger:hover { background:var(--red); color:#fff; }

  /* ── Analytics ── */
  .analytics-grid { display:grid; grid-template-columns:1fr 1fr; gap:24px; }
  .analytics-card { background:#fff; border:1px solid var(--border-soft); border-radius:4px; padding:28px; }
  .ac-title { font-family:'Playfair Display',serif; font-size:17px; font-weight:700; color:var(--ink); margin-bottom:20px; }
  .bar-row { display:flex; align-items:center; gap:12px; margin-bottom:14px; }
  .bar-label { font-size:12px; color:var(--ink-muted); width:80px; flex-shrink:0; }
  .bar-track { flex:1; height:8px; background:var(--cream-deep); border-radius:4px; overflow:hidden; }
  .bar-fill { height:100%; border-radius:4px; background:linear-gradient(90deg,var(--gold),var(--gold-light)); }
  .bar-val { font-size:11px; font-family:'JetBrains Mono',monospace; color:var(--ink-faint); width:40px; text-align:right; }
  .metric-list { list-style:none; }
  .metric-item { display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid var(--cream-dark); }
  .metric-item:last-child { border-bottom:none; }
  .metric-key { font-size:13px; color:var(--ink-soft); }
  .metric-num { font-family:'JetBrains Mono',monospace; font-size:14px; color:var(--gold); font-weight:500; }

  /* ── Security ── */
  .security-grid { display:grid; gap:24px; }
  .sec-log { font-family:'JetBrains Mono',monospace; background:var(--ink); color:var(--cream-dark); border-radius:4px; padding:24px; font-size:12px; line-height:1.9; max-height:320px; overflow-y:auto; }
  .sec-log-line { display:flex; gap:16px; }
  .sec-log-time { color:var(--gold); flex-shrink:0; }
  .sec-log-ok   { color:#6dba8a; }
  .sec-log-warn { color:#e0b060; }
  .sec-log-err  { color:#d07070; }

  @media(max-width:900px){
    .admin-sidebar { display:none; }
    .admin-main { padding:24px; }
    .admin-kpi { grid-template-columns:1fr 1fr; }
    .admin-header { padding:0 20px; }
    .at-td,.at-th { padding:10px 12px; }
    .settings-grid,.analytics-grid { grid-template-columns:1fr; }
  }
`;
document.head.appendChild(style);

// ── Utility ──────────────────────────────────────────────────
const TOKEN = () => localStorage.getItem('token');
const authHead = () => ({ 'Authorization': `Bearer ${TOKEN()}` });

// ── Placeholder datasets for system sections ──────────────────
const MOCK_SETTINGS = {
  general: [
    { label:'Site Name',       val:'Delala 7H',       type:'text' },
    { label:'Contact Email',   val:'admin@delala7h.et', type:'text' },
    { label:'Max Listings/User', val:'50',             type:'text' },
    { label:'Maintenance Mode', val:false,             type:'toggle' },
    { label:'New Registrations', val:true,             type:'toggle' },
  ],
  notifications: [
    { label:'Email on New User',    val:true,  type:'toggle' },
    { label:'Email on New Listing', val:true,  type:'toggle' },
    { label:'Email on Booking',     val:false, type:'toggle' },
    { label:'Daily Digest',         val:true,  type:'toggle' },
  ],
};

const SECURITY_LOG = [
  { time:'2025-05-14 09:41', msg:'Admin login — IP 196.189.4.10',  cls:'sec-log-ok' },
  { time:'2025-05-14 08:22', msg:'Failed login attempt — IP 45.33.12.81', cls:'sec-log-warn' },
  { time:'2025-05-14 07:55', msg:'Password changed — user id:112', cls:'sec-log-ok' },
  { time:'2025-05-13 22:14', msg:'Rate limit hit — IP 102.88.63.4', cls:'sec-log-warn' },
  { time:'2025-05-13 18:02', msg:'New user registered — buyer',    cls:'sec-log-ok' },
  { time:'2025-05-13 15:30', msg:'Property deleted — id:78',       cls:'sec-log-ok' },
  { time:'2025-05-13 11:11', msg:'Suspicious query blocked',       cls:'sec-log-err' },
  { time:'2025-05-12 20:44', msg:'Bulk export triggered by admin', cls:'sec-log-ok' },
];

// ── Sub-components ────────────────────────────────────────────

function UsersTab({ search, setSearch }) {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetch('http://localhost:5000/api/admin/users', { headers: authHead() })
      .then(r => r.json()).then(d => setUsers(d.data || [])).catch(() => {});
  }, []);

  const filtered = users.filter(u =>
    !search ||
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-panel">
      <div className="ap-header">
        <span className="ap-title">User Management</span>
        <div style={{display:'flex',gap:'10px',alignItems:'center'}}>
          <input className="ap-search" placeholder="Search name, email, role…" value={search} onChange={e => setSearch(e.target.value)} />
          <span className="ap-count">{filtered.length} users</span>
        </div>
      </div>
      <table className="admin-table">
        <thead>
          <tr>{['#','Name','Email','Role','Verified','Joined'].map(h => <th key={h} className="at-th">{h}</th>)}</tr>
        </thead>
        <tbody>
          {filtered.map((u,i) => (
            <tr key={u.id} className="at-tr">
              <td className="at-td at-mono">{String(i+1).padStart(2,'0')}</td>
              <td className="at-td" style={{fontWeight:600}}>{u.full_name}</td>
              <td className="at-td"><span className="at-mono">{u.email}</span></td>
              <td className="at-td"><span className={`role-chip ${u.role}`}>{u.role}</span></td>
              <td className="at-td">
                <span className={u.email_verified ? 'verified-yes' : 'verified-no'}>
                  {u.email_verified ? '● Verified' : '○ Pending'}
                </span>
              </td>
              <td className="at-td at-mono">
                {u.created_at ? new Date(u.created_at).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit'}) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filtered.length === 0 && <div className="no-records">No records found</div>}
    </div>
  );
}

function PropertiesTab({ search, setSearch }) {
  const [props, setProps] = useState([]);
  useEffect(() => {
    fetch('http://localhost:5000/api/properties', { headers: authHead() })
      .then(r => r.json()).then(d => setProps(d.data || [])).catch(() => {});
  }, []);

  const filtered = props.filter(p =>
    !search ||
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.city?.toLowerCase().includes(search.toLowerCase()) ||
    p.propertyType?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property?')) return;
    try {
      await fetch(`http://localhost:5000/api/properties/${id}`, { method:'DELETE', headers: authHead() });
      setProps(p => p.filter(x => x.id !== id));
    } catch { alert('Failed to delete.'); }
  };

  return (
    <div className="admin-panel">
      <div className="ap-header">
        <span className="ap-title">Property Management</span>
        <div style={{display:'flex',gap:'10px',alignItems:'center'}}>
          <input className="ap-search" placeholder="Search title, city, type…" value={search} onChange={e => setSearch(e.target.value)} />
          <span className="ap-count">{filtered.length} listings</span>
        </div>
      </div>
      <table className="admin-table">
        <thead>
          <tr>{['#','Title','City','Type','Price (ETB)','Beds','Status','Actions'].map(h => <th key={h} className="at-th">{h}</th>)}</tr>
        </thead>
        <tbody>
          {filtered.map((p,i) => (
            <tr key={p.id} className="at-tr">
              <td className="at-td at-mono">{String(i+1).padStart(2,'0')}</td>
              <td className="at-td" style={{fontWeight:600,maxWidth:180}}>{p.title}</td>
              <td className="at-td">{p.city}</td>
              <td className="at-td" style={{textTransform:'capitalize'}}>{p.propertyType||'—'}</td>
              <td className="at-td at-mono">{p.price?.toLocaleString()}</td>
              <td className="at-td at-mono">{p.bedrooms||0}</td>
              <td className="at-td"><span className={`status-chip ${p.status||'active'}`}>{p.status||'active'}</span></td>
              <td className="at-td">
                <div style={{display:'flex',gap:'6px'}}>
                  <Link to={`/property/${p.id}`}>
                    <button style={{padding:'5px 12px',background:'transparent',border:'1px solid var(--border)',borderRadius:'2px',cursor:'pointer',fontSize:'11px',color:'var(--ink-muted)',transition:'all 0.2s'}}
                      onMouseOver={e=>{e.target.style.borderColor='var(--gold)';e.target.style.color='var(--gold)'}}
                      onMouseOut={e=>{e.target.style.borderColor='var(--border)';e.target.style.color='var(--ink-muted)'}}>
                      View
                    </button>
                  </Link>
                  <button onClick={() => handleDelete(p.id)}
                    style={{padding:'5px 12px',background:'transparent',border:'1px solid rgba(184,50,50,0.2)',borderRadius:'2px',cursor:'pointer',fontSize:'11px',color:'var(--red)',transition:'all 0.2s'}}
                    onMouseOver={e=>{e.target.style.background='var(--red-bg)'}}
                    onMouseOut={e=>{e.target.style.background='transparent'}}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filtered.length === 0 && <div className="no-records">No properties found</div>}
    </div>
  );
}

function BookingsTab({ search, setSearch }) {
  const [bookings, setBookings] = useState([]);
  useEffect(() => {
    fetch('http://localhost:5000/api/admin/bookings', { headers: authHead() })
      .then(r => r.json()).then(d => setBookings(d.data || [])).catch(() => {});
  }, []);

  const filtered = bookings.filter(b =>
    !search ||
    b.property_title?.toLowerCase().includes(search.toLowerCase()) ||
    b.user_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-panel">
      <div className="ap-header">
        <span className="ap-title">Booking Management</span>
        <div style={{display:'flex',gap:'10px',alignItems:'center'}}>
          <input className="ap-search" placeholder="Search property, user…" value={search} onChange={e => setSearch(e.target.value)} />
          <span className="ap-count">{filtered.length} bookings</span>
        </div>
      </div>
      <table className="admin-table">
        <thead>
          <tr>{['#','Property','Renter','Start','End','Status'].map(h => <th key={h} className="at-th">{h}</th>)}</tr>
        </thead>
        <tbody>
          {filtered.map((b,i) => (
            <tr key={b.id} className="at-tr">
              <td className="at-td at-mono">{String(i+1).padStart(2,'0')}</td>
              <td className="at-td" style={{fontWeight:600}}>{b.property_title||'—'}</td>
              <td className="at-td">{b.user_name||b.user_email||'—'}</td>
              <td className="at-td at-mono">{b.start_date ? new Date(b.start_date).toLocaleDateString('en-GB') : '—'}</td>
              <td className="at-td at-mono">{b.end_date   ? new Date(b.end_date).toLocaleDateString('en-GB')   : '—'}</td>
              <td className="at-td"><span className={`status-chip ${b.status||'confirmed'}`}>{b.status||'confirmed'}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      {filtered.length === 0 && <div className="no-records">No bookings found</div>}
    </div>
  );
}

function SettingsTab() {
  const [toggles, setToggles] = useState({
    'Maintenance Mode': false,
    'New Registrations': true,
    'Email on New User': true,
    'Email on New Listing': true,
    'Email on Booking': false,
    'Daily Digest': true,
  });
  const toggle = (k) => setToggles(t => ({ ...t, [k]: !t[k] }));

  return (
    <div className="settings-grid">
      {/* General */}
      <div className="settings-section">
        <div className="ss-title">⚙️ General Settings</div>
        {[
          { label:'Site Name', val:'Delala 7H' },
          { label:'Contact Email', val:'admin@delala7h.et' },
          { label:'Max Listings / User', val:'50' },
        ].map(({ label, val }) => (
          <div key={label} className="ss-row">
            <span className="ss-row-label">{label}</span>
            <input className="ss-input" defaultValue={val} />
          </div>
        ))}
        {['Maintenance Mode','New Registrations'].map(k => (
          <div key={k} className="ss-row">
            <span className="ss-row-label">{k}</span>
            <button className={`ss-toggle ${toggles[k] ? '' : 'off'}`} onClick={() => toggle(k)} />
          </div>
        ))}
        <div style={{marginTop:20}}>
          <button className="ss-btn" onClick={() => alert('Settings saved!')}>Save Changes</button>
        </div>
      </div>

      {/* Notifications */}
      <div className="settings-section">
        <div className="ss-title">🔔 Notification Settings</div>
        {['Email on New User','Email on New Listing','Email on Booking','Daily Digest'].map(k => (
          <div key={k} className="ss-row">
            <span className="ss-row-label">{k}</span>
            <button className={`ss-toggle ${toggles[k] ? '' : 'off'}`} onClick={() => toggle(k)} />
          </div>
        ))}
        <div style={{marginTop:20}}>
          <button className="ss-btn" onClick={() => alert('Notification settings saved!')}>Save Changes</button>
        </div>
      </div>

      {/* Data Management */}
      <div className="settings-section">
        <div className="ss-title">🗄️ Data Management</div>
        <div className="ss-row"><span className="ss-row-label">Database Backups</span><button className="ss-btn" onClick={() => alert('Backup initiated…')}>Run Backup</button></div>
        <div className="ss-row"><span className="ss-row-label">Export All Users (CSV)</span><button className="ss-btn" onClick={() => alert('Export started…')}>Export</button></div>
        <div className="ss-row"><span className="ss-row-label">Export Listings (CSV)</span><button className="ss-btn" onClick={() => alert('Export started…')}>Export</button></div>
        <div className="ss-row"><span className="ss-row-label">Clear Cache</span><button className="ss-btn danger" onClick={() => alert('Cache cleared!')}>Clear Cache</button></div>
      </div>

      {/* Appearance */}
      <div className="settings-section">
        <div className="ss-title">🎨 Appearance</div>
        <div className="ss-row"><span className="ss-row-label">Logo Text</span><input className="ss-input" defaultValue="Delala 7H" /></div>
        <div className="ss-row"><span className="ss-row-label">Footer Text</span><input className="ss-input" defaultValue="© 2025 Delala 7H" /></div>
        <div className="ss-row"><span className="ss-row-label">Primary Color</span><input className="ss-input" defaultValue="#b8860b" /></div>
        <div style={{marginTop:20}}>
          <button className="ss-btn" onClick={() => alert('Appearance saved!')}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

function SecurityTab() {
  return (
    <div className="security-grid">
      <div className="settings-grid">
        <div className="settings-section">
          <div className="ss-title">🔒 Access Controls</div>
          <div className="ss-row"><span className="ss-row-label">2FA (Admin)</span><button className="ss-toggle" onClick={() => alert('2FA toggle coming soon')} /></div>
          <div className="ss-row"><span className="ss-row-label">Session Timeout</span><input className="ss-input" defaultValue="3600 s" /></div>
          <div className="ss-row"><span className="ss-row-label">Max Login Attempts</span><input className="ss-input" defaultValue="5" /></div>
          <div className="ss-row"><span className="ss-row-label">IP Allowlist</span><input className="ss-input" placeholder="0.0.0.0/0" /></div>
          <div style={{marginTop:20}}><button className="ss-btn">Save</button></div>
        </div>
        <div className="settings-section">
          <div className="ss-title">🛡️ Threat Overview</div>
          {[
            ['Blocked IPs',       '3',    'red'],
            ['Failed Logins (24h)', '12', 'amber'],
            ['Rate Limit Events', '47',   'amber'],
            ['Active Sessions',   '8',    'green'],
          ].map(([k,v,c]) => (
            <div key={k} className="ss-row">
              <span className="ss-row-label">{k}</span>
              <span className="at-mono" style={{
                color: c==='red'?'var(--red)':c==='green'?'var(--green)':'var(--gold)', fontWeight:600
              }}>{v}</span>
            </div>
          ))}
          <div style={{marginTop:20}}><button className="ss-btn danger" onClick={() => alert('Blocked IPs cleared.')}>Clear Blocked IPs</button></div>
        </div>
      </div>

      <div className="admin-panel" style={{marginTop:24}}>
        <div className="ap-header"><span className="ap-title">Security Audit Log</span><span className="ap-count">{SECURITY_LOG.length} events</span></div>
        <div className="sec-log">
          {SECURITY_LOG.map((l,i) => (
            <div key={i} className="sec-log-line">
              <span className="sec-log-time">{l.time}</span>
              <span className={l.cls}>{l.msg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AnalyticsTab() {
  const cities = [['Addis Ababa',82],['Dire Dawa',43],['Mekelle',28],['Hawassa',21],['Bahir Dar',16]];
  const types  = [['Apartment',61],['House',45],['Villa',20],['Studio',12],['Condo',8]];
  const metrics = [
    ['Total Page Views (30d)', '18,420'],
    ['Avg. Session Duration', '3m 42s'],
    ['Listings Created (30d)', '124'],
    ['Bookings Placed (30d)', '67'],
    ['Inquiries Sent (30d)', '312'],
    ['User Registrations (30d)', '89'],
    ['Conversion Rate', '3.6%'],
    ['Bounce Rate', '42%'],
  ];

  return (
    <div className="analytics-grid">
      <div className="analytics-card">
        <div className="ac-title">📍 Listings by City</div>
        {cities.map(([c,v]) => (
          <div key={c} className="bar-row">
            <span className="bar-label">{c}</span>
            <div className="bar-track"><div className="bar-fill" style={{width:`${v}%`}} /></div>
            <span className="bar-val">{v}%</span>
          </div>
        ))}
      </div>

      <div className="analytics-card">
        <div className="ac-title">🏠 Listings by Type</div>
        {types.map(([t,v]) => (
          <div key={t} className="bar-row">
            <span className="bar-label">{t}</span>
            <div className="bar-track"><div className="bar-fill" style={{width:`${v}%`}} /></div>
            <span className="bar-val">{v}%</span>
          </div>
        ))}
      </div>

      <div className="analytics-card" style={{gridColumn:'1/-1'}}>
        <div className="ac-title">📊 Platform Metrics (Last 30 Days)</div>
        <ul className="metric-list">
          {metrics.map(([k,v]) => (
            <li key={k} className="metric-item">
              <span className="metric-key">{k}</span>
              <span className="metric-num">{v}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ── Main Admin Page ───────────────────────────────────────────
function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState([]);
  const { user, logout } = useAuth();

  useEffect(() => {
    fetch('http://localhost:5000/api/admin/users', { headers: authHead() })
      .then(r => r.json()).then(d => setUsers(d.data || [])).catch(() => {});
  }, []);

  const roleCounts = users.reduce((acc,u) => { acc[u.role]=(acc[u.role]||0)+1; return acc; }, {});

  const sidebarItems = [
    { section:'Overview', items:[
      { id:'dashboard', icon:'📊', label:'Dashboard' },
      { id:'users',      icon:'👥', label:'Users' },
      { id:'properties', icon:'🏠', label:'Properties' },
      { id:'bookings',   icon:'📅', label:'Bookings' },
    ]},
    { section:'System', items:[
      { id:'settings', icon:'⚙️', label:'Settings' },
      { id:'security', icon:'🔒', label:'Security' },
      { id:'analytics',icon:'📈', label:'Analytics' },
    ]},
  ];

  const changeTab = (id) => { setActiveTab(id); setSearch(''); };

  const tabTitle = {
    dashboard:'Dashboard Overview', users:'User Management', properties:'Property Management',
    bookings:'Booking Management', settings:'Settings', security:'Security', analytics:'Analytics',
  };

  return (
    <div className="admin-root">
      {/* Header */}
      <header className="admin-header">
        <div className="admin-logo">Delala 7H</div>
        <nav className="admin-nav">
          <Link to="/">Home</Link>
          <span className="admin-badge">👑 {user?.fullName?.split(' ')[0]} · Admin</span>
          <button onClick={logout} className="admin-logout">Logout</button>
        </nav>
      </header>

      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          {sidebarItems.map(({ section, items }) => (
            <div key={section} className="asb-section">
              <span className="asb-label">{section}</span>
              {items.map(({ id, icon, label }) => (
                <div key={id} className={`asb-item${activeTab===id?' active':''}`} onClick={() => changeTab(id)}>
                  <span className="asb-icon">{icon}</span>{label}
                </div>
              ))}
            </div>
          ))}
        </aside>

        {/* Main */}
        <main className="admin-main">
          {/* Page heading */}
          <div style={{marginBottom:28}}>
            <div style={{fontSize:'10px',letterSpacing:'3px',textTransform:'uppercase',color:'var(--gold)',marginBottom:'6px',fontFamily:'JetBrains Mono,monospace'}}>
              Admin Console
            </div>
            <h1 style={{fontFamily:'Playfair Display,serif',fontSize:'28px',fontWeight:'900',color:'var(--ink)',letterSpacing:'-0.5px'}}>
              {tabTitle[activeTab]}
            </h1>
          </div>

          {/* ── Dashboard ── */}
          {activeTab === 'dashboard' && (
            <>
              <div className="admin-kpi">
                {[
                  ['TOTAL USERS',    users.length,           'All registered accounts'],
                  ['BUYERS',         roleCounts.buyer||0,    'Active buyers'],
                  ['RENTERS',        roleCounts.renter||0,   'Active renters'],
                  ['SELLERS',        roleCounts.seller||0,   'Active sellers'],
                ].map(([l,n,s]) => (
                  <div key={l} className="kpi-card">
                    <span className="kpi-label">{l}</span>
                    <span className="kpi-num">{n}</span>
                    <div className="kpi-sub">{s}</div>
                  </div>
                ))}
              </div>
              {/* Quick-nav tiles */}
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'16px',marginBottom:'28px'}}>
                {[
                  { id:'users',      icon:'👥', label:'Manage Users',      sub:`${users.length} accounts` },
                  { id:'properties', icon:'🏠', label:'Manage Properties', sub:'View & moderate' },
                  { id:'bookings',   icon:'📅', label:'View Bookings',     sub:'All reservations' },
                  { id:'analytics',  icon:'📈', label:'Analytics',         sub:'Platform metrics' },
                  { id:'settings',   icon:'⚙️', label:'Settings',          sub:'Site configuration' },
                  { id:'security',   icon:'🔒', label:'Security',          sub:'Audit & access' },
                ].map(t => (
                  <div key={t.id} onClick={() => changeTab(t.id)}
                    style={{background:'#fff',border:'1px solid var(--border-soft)',borderRadius:'4px',padding:'20px 22px',cursor:'pointer',transition:'all 0.2s',display:'flex',alignItems:'center',gap:'14px'}}
                    onMouseOver={e=>{e.currentTarget.style.borderColor='var(--gold)';e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(26,18,8,0.08)'}}
                    onMouseOut={e=>{e.currentTarget.style.borderColor='var(--border-soft)';e.currentTarget.style.transform='';e.currentTarget.style.boxShadow=''}}>
                    <span style={{fontSize:'26px'}}>{t.icon}</span>
                    <div>
                      <div style={{fontSize:'13px',fontWeight:'600',color:'var(--ink)'}}>{t.label}</div>
                      <div style={{fontSize:'11px',color:'var(--ink-faint)',marginTop:'2px'}}>{t.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
              {/* Recent users preview */}
              <UsersTab search="" setSearch={() => {}} />
            </>
          )}

          {activeTab === 'users'      && <UsersTab      search={search} setSearch={setSearch} />}
          {activeTab === 'properties' && <PropertiesTab search={search} setSearch={setSearch} />}
          {activeTab === 'bookings'   && <BookingsTab   search={search} setSearch={setSearch} />}
          {activeTab === 'settings'   && <SettingsTab />}
          {activeTab === 'security'   && <SecurityTab />}
          {activeTab === 'analytics'  && <AnalyticsTab />}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboardPage;