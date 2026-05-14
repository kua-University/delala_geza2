import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');

  :root {
    --cream:#f5f0e8; --cream-dark:#ede5d4; --cream-deep:#e0d5c0;
    --ink:#1a1208; --ink-soft:#3a2e1a; --ink-muted:#6b5a3a; --ink-faint:#8a7a5a;
    --gold:#b8860b; --gold-light:#d4a017; --gold-faint:rgba(184,134,11,0.10);
    --border:rgba(180,140,60,0.18); --border-soft:rgba(180,140,60,0.10);
  }

  .buyer-root { min-height:100vh; background:var(--cream); font-family:'DM Sans',sans-serif; color:var(--ink); }

  /* Header */
  .buyer-header {
    position:sticky; top:0; z-index:100;
    background:rgba(245,240,232,0.95); backdrop-filter:blur(12px);
    border-bottom:1px solid var(--border-soft); padding:0 48px; height:68px;
    display:flex; align-items:center; justify-content:space-between;
  }
  .buyer-logo { font-family:'Playfair Display',serif; font-size:22px; font-weight:900; background:linear-gradient(135deg,#b8860b,#8b6914); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
  .buyer-nav { display:flex; gap:28px; align-items:center; }
  .buyer-nav a { color:var(--ink-muted); text-decoration:none; font-size:13px; font-weight:500; transition:color 0.2s; }
  .buyer-nav a:hover,.buyer-nav a.active { color:var(--gold); }
  .buyer-badge { background:var(--gold-faint); border:1px solid var(--border); color:var(--gold); padding:6px 14px; border-radius:20px; font-size:12px; font-weight:600; }
  .buyer-logout {
    background:transparent; border:1px solid var(--border); color:var(--ink-faint);
    padding:7px 16px; border-radius:3px; cursor:pointer; font-size:12px;
    font-family:'DM Sans',sans-serif; transition:all 0.2s;
  }
  .buyer-logout:hover { border-color:#b83232; color:#b83232; }

  /* Hero */
  .buyer-hero {
    background:var(--ink); padding:80px 48px 64px; position:relative; overflow:hidden;
    border-bottom:1px solid rgba(184,134,11,0.15);
  }
  .buyer-hero::before {
    content:''; position:absolute; top:-300px; right:-200px;
    width:700px; height:700px; border-radius:50%;
    background:radial-gradient(circle,rgba(184,134,11,0.10) 0%,transparent 65%);
  }
  .bh-eyebrow { font-size:11px; letter-spacing:3px; text-transform:uppercase; color:var(--gold); margin-bottom:16px; display:block; }
  .bh-title { font-family:'Playfair Display',serif; font-size:52px; font-weight:900; color:var(--cream); letter-spacing:-1.5px; margin-bottom:16px; line-height:1.05; }
  .bh-title em { color:var(--gold); font-style:italic; }
  .bh-sub { font-size:16px; color:var(--ink-faint); max-width:500px; line-height:1.7; font-weight:300; }

  /* Filters */
  .buyer-filters {
    background:#fff; border-bottom:1px solid var(--border-soft);
    padding:18px 48px; display:flex; gap:12px; align-items:center; flex-wrap:wrap;
    box-shadow:0 2px 8px rgba(26,18,8,0.04);
  }
  .bf-label { font-size:10px; letter-spacing:2.5px; text-transform:uppercase; color:var(--gold); font-weight:600; margin-right:4px; }
  .bf-input {
    padding:9px 14px; background:var(--cream); border:1px solid var(--border);
    border-radius:2px; color:var(--ink); font-size:13px; font-family:'DM Sans',sans-serif;
    outline:none; transition:border-color 0.2s; width:140px;
  }
  .bf-input::placeholder { color:var(--ink-faint); }
  .bf-input:focus { border-color:var(--gold); }
  .bf-clear {
    background:transparent; border:1px solid var(--border); color:var(--ink-muted);
    padding:9px 20px; border-radius:2px; cursor:pointer; font-size:12px;
    font-family:'DM Sans',sans-serif; transition:all 0.2s;
  }
  .bf-clear:hover { border-color:var(--gold); color:var(--gold); }
  .bf-count { margin-left:auto; font-size:13px; color:var(--ink-faint); font-weight:500; }

  /* Grid */
  .buyer-section { max-width:1300px; margin:0 auto; padding:48px; }
  .buyer-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(360px,1fr)); gap:28px; }

  .bp-card {
    background:#fff; border:1px solid rgba(180,140,60,0.10);
    border-radius:4px; overflow:hidden; cursor:pointer;
    transition:transform 0.3s,border-color 0.3s,box-shadow 0.3s; position:relative;
  }
  .bp-card:hover { transform:translateY(-4px); border-color:var(--border); box-shadow:0 16px 48px rgba(26,18,8,0.11); }
  .bp-img { width:100%; height:210px; object-fit:cover; filter:sepia(8%) brightness(0.97); transition:filter 0.3s; }
  .bp-card:hover .bp-img { filter:sepia(0%) brightness(1); }
  .bp-tag {
    position:absolute; top:16px; left:16px;
    background:var(--gold); color:var(--cream);
    font-size:10px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase;
    padding:4px 10px; border-radius:2px;
  }
  .bp-body { padding:24px; }
  .bp-type { font-size:10px; letter-spacing:2px; text-transform:uppercase; color:var(--gold); margin-bottom:8px; font-weight:600; }
  .bp-title { font-family:'Playfair Display',serif; font-size:20px; color:var(--ink); margin-bottom:6px; font-weight:700; }
  .bp-loc { font-size:13px; color:var(--ink-faint); margin-bottom:16px; }
  .bp-specs { display:flex; gap:16px; font-size:13px; color:var(--ink-muted); margin-bottom:20px; padding-bottom:20px; border-bottom:1px solid var(--cream-dark); }
  .bp-footer { display:flex; justify-content:space-between; align-items:center; }
  .bp-price { font-family:'Playfair Display',serif; font-size:24px; font-weight:900; color:var(--ink); }
  .bp-price-label { font-size:11px; font-family:'DM Sans',sans-serif; color:var(--ink-faint); font-weight:400; }
  .bp-btns { display:flex; gap:8px; }
  .bp-view {
    background:transparent; border:1px solid var(--border); color:var(--ink-muted);
    padding:8px 16px; border-radius:2px; cursor:pointer; font-size:12px;
    font-family:'DM Sans',sans-serif; transition:all 0.2s;
  }
  .bp-view:hover { border-color:var(--gold); color:var(--gold); }
  .bp-buy {
    background:var(--ink); border:none; color:var(--cream); padding:8px 20px;
    border-radius:2px; cursor:pointer; font-size:12px; font-weight:600;
    font-family:'DM Sans',sans-serif; letter-spacing:0.5px; transition:background 0.2s;
  }
  .bp-buy:hover { background:var(--gold); color:var(--ink); }

  .buyer-empty { text-align:center; padding:80px; color:var(--ink-faint); }
  .buyer-empty-icon { font-size:48px; margin-bottom:16px; display:block; }

  @media(max-width:768px){
    .buyer-header { padding:0 20px; }
    .buyer-hero { padding:60px 24px 40px; }
    .bh-title { font-size:36px; }
    .buyer-filters { padding:16px 24px; }
    .buyer-section { padding:32px 24px; }
    .buyer-grid { grid-template-columns:1fr; }
  }
`;
document.head.appendChild(style);

function BuyerBrowsePage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ location:'', minPrice:'', maxPrice:'' });
  const { user, logout } = useAuth();

  useEffect(() => {
    fetch('http://localhost:5000/api/properties')
      .then(r => r.json())
      .then(d => { setProperties(d.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = properties.filter(p => {
    if (filters.location && !p.city?.toLowerCase().includes(filters.location.toLowerCase())) return false;
    if (filters.minPrice && p.price < parseInt(filters.minPrice)) return false;
    if (filters.maxPrice && p.price > parseInt(filters.maxPrice)) return false;
    return true;
  });

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  const handleBuy = (p) => alert(`💰 Inquiry submitted for "${p.title}"!\nThe seller will contact you shortly.`);

  return (
    <div className="buyer-root">
      <header className="buyer-header">
        <div className="buyer-logo">Delelaገዛ</div>
        <nav className="buyer-nav">
          <Link to="/">Home</Link>
          <Link to="/browse" className="active">Browse</Link>
          <span className="buyer-badge">💰 {user?.fullName?.split(' ')[0]}</span>
          <button onClick={logout} className="buyer-logout">Logout</button>
        </nav>
      </header>

      <div className="buyer-hero">
        <span className="bh-eyebrow">Properties for Sale · Ethiopia</span>
        <h1 className="bh-title">Invest in Your <em>Future</em></h1>
        <p className="bh-sub">Browse {properties.length}+ properties available for purchase across Ethiopia's major cities.</p>
      </div>

      <div className="buyer-filters">
        <span className="bf-label">Filter:</span>
        <input className="bf-input" type="text" placeholder="City..." onChange={e => setFilter('location', e.target.value)} />
        <input className="bf-input" type="number" placeholder="Min ETB" onChange={e => setFilter('minPrice', e.target.value)} />
        <input className="bf-input" type="number" placeholder="Max ETB" onChange={e => setFilter('maxPrice', e.target.value)} />
        <button onClick={() => setFilters({ location:'', minPrice:'', maxPrice:'' })} className="bf-clear">Clear Filters</button>
        <span className="bf-count">{filtered.length} results</span>
      </div>

      <div className="buyer-section">
        {loading ? (
          <div style={{color:'var(--ink-faint)',textAlign:'center',padding:'80px',fontSize:'14px',letterSpacing:'1px'}}>Loading properties…</div>
        ) : filtered.length === 0 ? (
          <div className="buyer-empty">
            <span className="buyer-empty-icon">🔍</span>
            <p>No properties match your filters.</p>
          </div>
        ) : (
          <div className="buyer-grid">
            {filtered.map(p => (
              <div key={p.id} className="bp-card">
                <img src={p.images?.[0] || `https://placehold.co/700x400/e8d5a0/5a4a2a?text=${encodeURIComponent(p.title||'Property')}`} alt={p.title} className="bp-img" />
                <span className="bp-tag">For Sale</span>
                <div className="bp-body">
                  <div className="bp-type">{p.propertyType || 'Apartment'}</div>
                  <div className="bp-title">{p.title}</div>
                  <div className="bp-loc">📍 {p.city}, {p.district}</div>
                  <div className="bp-specs">
                    <span>🛏 {p.bedrooms||0} beds</span>
                    <span>🛁 {p.bathrooms||0} baths</span>
                    <span>📐 {p.area||0} m²</span>
                  </div>
                  <div className="bp-footer">
                    <div>
                      <div className="bp-price">ETB {p.price?.toLocaleString()}</div>
                      <div className="bp-price-label">Total Price</div>
                    </div>
                    <div className="bp-btns">
                      <Link to={`/property/${p.id}`}><button className="bp-view">Details</button></Link>
                      <button onClick={() => handleBuy(p)} className="bp-buy">Inquire Now</button>
                    </div>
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

export default BuyerBrowsePage;