import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');

  :root {
    --cream:#f5f0e8; --cream-dark:#ede5d4;
    --ink:#1a1208; --ink-soft:#3a2e1a; --ink-muted:#6b5a3a; --ink-faint:#8a7a5a;
    --gold:#b8860b; --gold-light:#d4a017; --gold-faint:rgba(184,134,11,0.10);
    --border:rgba(180,140,60,0.18); --border-soft:rgba(180,140,60,0.10);
  }

  .seller-root { min-height:100vh; background:var(--cream); font-family:'DM Sans',sans-serif; color:var(--ink); }

  /* Header */
  .seller-header {
    background:rgba(245,240,232,0.96); backdrop-filter:blur(12px);
    border-bottom:1px solid var(--border-soft); padding:0 48px; height:68px;
    display:flex; align-items:center; justify-content:space-between;
  }
  .seller-logo { font-family:'Playfair Display',serif; font-size:22px; font-weight:900; background:linear-gradient(135deg,#b8860b,#8b6914); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
  .seller-nav { display:flex; gap:28px; align-items:center; }
  .seller-nav a { color:var(--ink-muted); text-decoration:none; font-size:13px; font-weight:500; transition:color 0.2s; }
  .seller-nav a:hover,.seller-nav a.active { color:var(--gold); }
  .seller-badge { background:var(--gold-faint); border:1px solid var(--border); color:var(--gold); padding:6px 14px; border-radius:20px; font-size:12px; font-weight:600; }
  .seller-logout { background:transparent; border:1px solid var(--border); color:var(--ink-faint); padding:7px 16px; border-radius:3px; cursor:pointer; font-size:12px; font-family:'DM Sans',sans-serif; transition:all 0.2s; }
  .seller-logout:hover { border-color:#b83232; color:#b83232; }

  /* Hero */
  .seller-hero {
    background:var(--ink); padding:64px 48px;
    display:grid; grid-template-columns:1fr auto; align-items:center; gap:40px;
    border-bottom:1px solid rgba(184,134,11,0.12); position:relative; overflow:hidden;
  }
  .seller-hero::after {
    content:''; position:absolute; right:0; top:0; bottom:0; width:40%;
    background:linear-gradient(90deg,transparent,rgba(184,134,11,0.04)); pointer-events:none;
  }
  .sh-eyebrow { font-size:10px; letter-spacing:4px; text-transform:uppercase; color:var(--gold); margin-bottom:14px; display:block; }
  .sh-title { font-family:'Playfair Display',serif; font-size:46px; font-weight:900; color:var(--cream); letter-spacing:-1.5px; line-height:1.05; margin-bottom:12px; }
  .sh-sub { font-size:15px; color:var(--ink-faint); font-weight:300; line-height:1.7; max-width:480px; }

  .seller-stats { display:flex; gap:0; }
  .ss-stat { text-align:center; padding:24px 32px; border-left:1px solid rgba(184,134,11,0.15); }
  .ss-num { font-family:'Playfair Display',serif; font-size:32px; font-weight:900; color:var(--gold); display:block; }
  .ss-label { font-size:11px; color:var(--ink-faint); letter-spacing:1.5px; text-transform:uppercase; margin-top:2px; }

  /* Toolbar */
  .seller-toolbar {
    background:#fff; padding:0 48px;
    border-bottom:1px solid var(--border-soft);
    display:flex; align-items:center; gap:16px; height:56px;
    box-shadow:0 1px 6px rgba(26,18,8,0.04);
  }
  .st-label { font-size:11px; color:var(--ink-faint); letter-spacing:2px; text-transform:uppercase; flex:1; }
  .st-add {
    background:var(--ink); color:var(--cream); border:none; padding:9px 24px; border-radius:2px; cursor:pointer;
    font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; letter-spacing:1px; text-transform:uppercase;
    transition:background 0.2s;
  }
  .st-add:hover { background:var(--gold); color:var(--ink); }
  .st-cancel { background:transparent; color:var(--ink-muted); border:1px solid var(--border); padding:8px 20px; border-radius:2px; cursor:pointer; font-size:12px; font-family:'DM Sans',sans-serif; transition:all 0.2s; }
  .st-cancel:hover { color:var(--ink); border-color:var(--ink); }

  /* Form */
  .seller-form-wrap { background:#fff; border-bottom:1px solid var(--border-soft); padding:0 48px 40px; }
  .sf2-title { font-family:'Playfair Display',serif; font-size:22px; font-weight:900; color:var(--ink); padding-top:32px; margin-bottom:24px; }
  .sf2-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:16px; }
  .sf2-full { grid-column:1/-1; }
  .sf2-label { display:block; font-size:10px; letter-spacing:2px; text-transform:uppercase; color:var(--ink-faint); margin-bottom:8px; font-weight:600; }
  .sf2-input {
    width:100%; padding:11px 14px; background:var(--cream); border:1px solid var(--border);
    border-radius:2px; color:var(--ink); font-size:14px; font-family:'DM Sans',sans-serif;
    outline:none; transition:border-color 0.2s;
  }
  .sf2-input::placeholder { color:var(--ink-faint); }
  .sf2-input:focus { border-color:var(--gold); }
  .sf2-submit {
    background:var(--ink); color:var(--cream); border:none;
    padding:13px 32px; border-radius:2px; cursor:pointer;
    font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; letter-spacing:1px; text-transform:uppercase;
    margin-top:8px; transition:background 0.2s;
  }
  .sf2-submit:hover { background:var(--gold); color:var(--ink); }

  /* Listings */
  .seller-listings { max-width:1300px; margin:0 auto; padding:48px; }
  .sl-header { display:flex; justify-content:space-between; align-items:baseline; margin-bottom:32px; }
  .sl-title { font-family:'Playfair Display',serif; font-size:28px; font-weight:900; color:var(--ink); letter-spacing:-0.5px; }
  .sl-count { font-size:13px; color:var(--ink-faint); }
  .sl-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(360px,1fr)); gap:24px; }

  .sp-card {
    background:#fff; border:1px solid var(--border-soft); border-radius:4px; overflow:hidden;
    transition:transform 0.25s,border-color 0.25s,box-shadow 0.25s;
  }
  .sp-card:hover { transform:translateY(-3px); border-color:var(--border); box-shadow:0 12px 32px rgba(26,18,8,0.09); }

  .sp-img-wrap { position:relative; }
  .sp-img { width:100%; height:200px; object-fit:cover; filter:sepia(8%) brightness(0.97); }
  .sp-status {
    position:absolute; top:14px; right:14px;
    padding:4px 10px; border-radius:2px; font-size:10px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase;
  }
  .sp-status.active { background:var(--gold); color:var(--cream); }
  .sp-status.inactive { background:#b83232; color:#fff; }

  .sp-body { padding:22px; }
  .sp-type { font-size:10px; letter-spacing:2px; text-transform:uppercase; color:var(--gold); margin-bottom:8px; font-weight:600; }
  .sp-title { font-family:'Playfair Display',serif; font-size:19px; font-weight:700; color:var(--ink); margin-bottom:6px; }
  .sp-loc { font-size:13px; color:var(--ink-faint); margin-bottom:14px; }
  .sp-price { font-family:'Playfair Display',serif; font-size:26px; font-weight:900; color:var(--ink); margin-bottom:12px; }
  .sp-specs { display:flex; gap:16px; font-size:13px; color:var(--ink-muted); padding:14px 0; border-top:1px solid var(--cream-dark); border-bottom:1px solid var(--cream-dark); margin-bottom:16px; }
  .sp-btns { display:flex; gap:10px; }
  .sp-view {
    background:transparent; border:1px solid var(--border); color:var(--ink-muted);
    padding:9px 0; flex:1; border-radius:2px; cursor:pointer;
    font-size:12px; font-weight:600; font-family:'DM Sans',sans-serif; transition:all 0.2s;
  }
  .sp-view:hover { border-color:var(--gold); color:var(--gold); }
  .sp-delete {
    background:transparent; border:1px solid rgba(184,50,50,0.2); color:#8a5050;
    padding:9px 0; flex:1; border-radius:2px; cursor:pointer;
    font-size:12px; font-weight:600; font-family:'DM Sans',sans-serif; transition:all 0.2s;
  }
  .sp-delete:hover { background:rgba(184,50,50,0.06); border-color:rgba(184,50,50,0.5); color:#b83232; }

  .empty-seller { text-align:center; padding:80px; color:var(--ink-faint); }
  .empty-seller-icon { font-size:48px; margin-bottom:16px; display:block; }
  .empty-seller-txt { font-size:15px; }

  @media(max-width:900px){
    .seller-header { padding:0 20px; }
    .seller-hero { grid-template-columns:1fr; padding:48px 24px; }
    .seller-stats { flex-wrap:wrap; }
    .seller-toolbar,.seller-form-wrap { padding-left:24px; padding-right:24px; }
    .sf2-grid { grid-template-columns:1fr; }
    .seller-listings { padding:32px 24px; }
    .sl-grid { grid-template-columns:1fr; }
  }
`;
document.head.appendChild(style);

function SellerListingPage() {
  const [properties, setProperties] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title:'', description:'', price:'', propertyType:'apartment',
    bedrooms:'', bathrooms:'', area:'', city:'', district:'', address:''
  });
  const { user, logout } = useAuth();
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetch('http://localhost:5000/api/properties/my-listings', {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json()).then(d => setProperties(d.data || [])).catch(() => {});
  }, []);

  const set = (k, v) => setFormData(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/properties', {
        method:'POST',
        headers:{ 'Content-Type':'application/json','Authorization':`Bearer ${token}` },
        body: JSON.stringify({ ...formData, price:parseFloat(formData.price), bedrooms:parseInt(formData.bedrooms)||0, bathrooms:parseInt(formData.bathrooms)||0, area:parseFloat(formData.area)||0 })
      });
      const d = await res.json();
      if (d.data) {
        setProperties(p => [d.data, ...p]);
        setShowForm(false);
        setFormData({ title:'',description:'',price:'',propertyType:'apartment',bedrooms:'',bathrooms:'',area:'',city:'',district:'',address:'' });
        alert('✅ Listing published successfully!');
      }
    } catch (err) { alert('Failed to publish listing. Please try again.'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await fetch(`http://localhost:5000/api/properties/${id}`, {
        method:'DELETE', headers:{ 'Authorization':`Bearer ${token}` }
      });
      setProperties(p => p.filter(x => x.id !== id));
    } catch (err) { alert('Failed to delete listing.'); }
  };

  return (
    <div className="seller-root">
      <header className="seller-header">
        <div className="seller-logo">Delelaገዛ</div>
        <nav className="seller-nav">
          <Link to="/">Home</Link>
          <Link to="/browse">Browse</Link>
          <Link to="/listing" className="active">My Listings</Link>
          <span className="seller-badge">🏪 {user?.fullName?.split(' ')[0]}</span>
          <button onClick={logout} className="seller-logout">Logout</button>
        </nav>
      </header>

      <div className="seller-hero">
        <div>
          <span className="sh-eyebrow">Seller Dashboard</span>
          <h1 className="sh-title">Manage Your Portfolio</h1>
          <p className="sh-sub">List, track, and manage your properties. Reach thousands of qualified buyers and renters across Ethiopia.</p>
        </div>
        <div className="seller-stats">
          {[[properties.length,'Listings'],['—','Views'],['—','Inquiries']].map(([n,l]) => (
            <div key={l} className="ss-stat">
              <span className="ss-num">{n}</span>
              <span className="ss-label">{l}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="seller-toolbar">
        <span className="st-label">{properties.length} active listing{properties.length !== 1 ? 's' : ''}</span>
        {showForm
          ? <button onClick={() => setShowForm(false)} className="st-cancel">Cancel</button>
          : <button onClick={() => setShowForm(true)} className="st-add">+ New Listing</button>
        }
      </div>

      {showForm && (
        <div className="seller-form-wrap">
          <h3 className="sf2-title">New Property Listing</h3>
          <form onSubmit={handleSubmit}>
            <div className="sf2-grid">
              <div className="sf2-full">
                <label className="sf2-label">Property Title</label>
                <input className="sf2-input" type="text" placeholder="Modern 3BR Apartment in Bole" value={formData.title} onChange={e => set('title',e.target.value)} required />
              </div>
              <div className="sf2-full">
                <label className="sf2-label">Description</label>
                <textarea className="sf2-input" rows="3" placeholder="Describe the property…" value={formData.description} onChange={e => set('description',e.target.value)} style={{resize:'vertical'}} required />
              </div>
              <div>
                <label className="sf2-label">Price (ETB)</label>
                <input className="sf2-input" type="number" placeholder="500000" value={formData.price} onChange={e => set('price',e.target.value)} required />
              </div>
              <div>
                <label className="sf2-label">Property Type</label>
                <select className="sf2-input" value={formData.propertyType} onChange={e => set('propertyType',e.target.value)}>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="villa">Villa</option>
                  <option value="condo">Condo</option>
                  <option value="studio">Studio</option>
                </select>
              </div>
              <div>
                <label className="sf2-label">Area (m²)</label>
                <input className="sf2-input" type="number" placeholder="120" value={formData.area} onChange={e => set('area',e.target.value)} />
              </div>
              <div>
                <label className="sf2-label">City</label>
                <input className="sf2-input" type="text" placeholder="Addis Ababa" value={formData.city} onChange={e => set('city',e.target.value)} required />
              </div>
              <div>
                <label className="sf2-label">District</label>
                <input className="sf2-input" type="text" placeholder="Bole" value={formData.district} onChange={e => set('district',e.target.value)} required />
              </div>
              <div>
                <label className="sf2-label">Address</label>
                <input className="sf2-input" type="text" placeholder="Street address…" value={formData.address} onChange={e => set('address',e.target.value)} />
              </div>
              <div>
                <label className="sf2-label">Bedrooms</label>
                <input className="sf2-input" type="number" placeholder="3" value={formData.bedrooms} onChange={e => set('bedrooms',e.target.value)} />
              </div>
              <div>
                <label className="sf2-label">Bathrooms</label>
                <input className="sf2-input" type="number" placeholder="2" value={formData.bathrooms} onChange={e => set('bathrooms',e.target.value)} />
              </div>
            </div>
            <button type="submit" className="sf2-submit">Publish Listing</button>
          </form>
        </div>
      )}

      <div className="seller-listings">
        <div className="sl-header">
          <h2 className="sl-title">My Listings</h2>
          <span className="sl-count">{properties.length} properties</span>
        </div>
        {properties.length === 0 ? (
          <div className="empty-seller">
            <span className="empty-seller-icon">🏗️</span>
            <p className="empty-seller-txt">No listings yet. Click "New Listing" to get started.</p>
          </div>
        ) : (
          <div className="sl-grid">
            {properties.map(p => (
              <div key={p.id} className="sp-card">
                <div className="sp-img-wrap">
                  <img src={p.images?.[0] || `https://placehold.co/700x400/e8d5a0/5a4a2a?text=${encodeURIComponent(p.title||'Property')}`} alt={p.title} className="sp-img" />
                  <span className={`sp-status ${p.status==='active'?'active':'inactive'}`}>{p.status||'active'}</span>
                </div>
                <div className="sp-body">
                  <div className="sp-type">{p.propertyType||'Apartment'}</div>
                  <div className="sp-title">{p.title}</div>
                  <div className="sp-loc">📍 {p.city}, {p.district}</div>
                  <div className="sp-price">ETB {p.price?.toLocaleString()}</div>
                  <div className="sp-specs">
                    <span>🛏 {p.bedrooms||0}</span>
                    <span>🛁 {p.bathrooms||0}</span>
                    <span>📐 {p.area||0} m²</span>
                  </div>
                  <div className="sp-btns">
                    <Link to={`/property/${p.id}`} style={{flex:1,display:'flex'}}>
                      <button className="sp-view" style={{width:'100%'}}>View Details</button>
                    </Link>
                    <button onClick={() => handleDelete(p.id)} className="sp-delete">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SellerListingPage;