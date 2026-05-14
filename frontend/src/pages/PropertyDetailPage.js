import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');

  :root {
    --cream:#f5f0e8; --cream-dark:#ede5d4;
    --ink:#1a1208; --ink-muted:#6b5a3a; --ink-faint:#8a7a5a;
    --gold:#b8860b; --gold-light:#d4a017;
    --border:rgba(180,140,60,0.18); --border-soft:rgba(180,140,60,0.10);
  }

  .detail-root { min-height:100vh; background:var(--cream); font-family:'DM Sans',sans-serif; color:var(--ink); }

  .detail-header {
    background:rgba(245,240,232,0.96); backdrop-filter:blur(12px);
    border-bottom:1px solid var(--border-soft); padding:0 48px; height:68px;
    display:flex; align-items:center; justify-content:space-between;
    position:sticky; top:0; z-index:100;
  }
  .detail-logo { font-family:'Playfair Display',serif; font-size:22px; font-weight:900; background:linear-gradient(135deg,#b8860b,#8b6914); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
  .detail-nav-link { color:var(--ink-muted); text-decoration:none; font-size:13px; font-weight:500; transition:color 0.2s; }
  .detail-nav-link:hover { color:var(--gold); }

  .detail-hero { height:480px; position:relative; overflow:hidden; }
  .detail-hero-img { width:100%; height:100%; object-fit:cover; filter:sepia(10%) brightness(0.88); }
  .detail-hero-overlay { position:absolute; inset:0; background:linear-gradient(to top,rgba(26,18,8,0.72) 0%,transparent 50%); }
  .detail-hero-badge {
    position:absolute; top:32px; left:48px;
    background:rgba(245,240,232,0.92); backdrop-filter:blur(8px);
    padding:6px 16px; border-radius:2px; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:var(--gold); font-weight:600;
  }
  .detail-hero-price { position:absolute; bottom:40px; left:48px; color:#fff; }
  .dhp-amount { font-family:'Playfair Display',serif; font-size:48px; font-weight:900; display:block; letter-spacing:-1px; }
  .dhp-label { font-size:14px; color:rgba(255,255,255,0.65); }

  .detail-layout { max-width:1100px; margin:0 auto; padding:0 48px 80px; display:grid; grid-template-columns:1fr 360px; gap:48px; align-items:start; }
  .detail-left { padding-top:48px; }
  .dl-back { color:var(--gold); text-decoration:none; font-size:11px; letter-spacing:1.5px; text-transform:uppercase; display:inline-flex; align-items:center; gap:6px; margin-bottom:28px; transition:gap 0.2s; font-weight:500; }
  .dl-back:hover { gap:10px; }
  .dl-title { font-family:'Playfair Display',serif; font-size:40px; font-weight:900; letter-spacing:-1px; margin-bottom:8px; line-height:1.1; }
  .dl-loc { font-size:14px; color:var(--ink-faint); margin-bottom:32px; }

  .dl-specs { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:36px; }
  .dls-item { background:#fff; border:1px solid var(--border-soft); border-radius:4px; padding:18px; text-align:center; }
  .dls-icon { font-size:20px; display:block; margin-bottom:6px; }
  .dls-val { font-family:'Playfair Display',serif; font-size:20px; font-weight:700; color:var(--ink); display:block; }
  .dls-label { font-size:10px; color:var(--ink-faint); letter-spacing:1.5px; text-transform:uppercase; }

  .dl-section { margin-bottom:32px; }
  .dl-section-title { font-family:'Playfair Display',serif; font-size:22px; font-weight:700; margin-bottom:14px; padding-bottom:10px; border-bottom:1px solid var(--border-soft); }
  .dl-desc { font-size:15px; color:var(--ink-muted); line-height:1.8; font-weight:300; }

  .detail-sidebar { padding-top:48px; position:sticky; top:80px; }
  .ds-card { background:#fff; border:1px solid var(--border-soft); border-radius:6px; overflow:hidden; box-shadow:0 8px 32px rgba(26,18,8,0.08); }
  .ds-card-top { background:var(--ink); padding:28px; }
  .dsc-price { font-family:'Playfair Display',serif; font-size:36px; font-weight:900; color:var(--cream); }
  .dsc-price-label { font-size:12px; color:var(--ink-faint); margin-top:4px; }
  .ds-card-body { padding:28px; }
  .ds-agent { display:flex; align-items:center; gap:14px; margin-bottom:24px; padding-bottom:24px; border-bottom:1px solid var(--cream-dark); }
  .ds-agent-avatar { width:48px; height:48px; border-radius:50%; background:linear-gradient(135deg,var(--gold),#8b6914); display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; }
  .ds-agent-name { font-size:14px; font-weight:600; color:var(--ink); }
  .ds-agent-role { font-size:12px; color:var(--ink-faint); margin-top:2px; }

  .ds-inquire {
    width:100%; padding:14px; background:var(--gold); color:var(--ink); border:none; cursor:pointer;
    font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; letter-spacing:1px; text-transform:uppercase;
    border-radius:3px; transition:background 0.2s; margin-bottom:10px;
  }
  .ds-inquire:hover { background:var(--gold-light); }
  .ds-inquire-ghost {
    width:100%; padding:13px; background:transparent; color:var(--ink); border:1.5px solid var(--ink); cursor:pointer;
    font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; letter-spacing:0.5px; text-transform:uppercase;
    border-radius:3px; transition:all 0.2s;
  }
  .ds-inquire-ghost:hover { background:var(--ink); color:var(--cream); }
  .ds-note { font-size:11px; color:var(--ink-faint); text-align:center; margin-top:14px; line-height:1.6; }

  @media(max-width:900px){
    .detail-header { padding:0 20px; }
    .detail-hero { height:320px; }
    .dhp-amount { font-size:32px; }
    .detail-hero-price,.detail-hero-badge { left:24px; }
    .detail-layout { grid-template-columns:1fr; padding:0 24px 60px; gap:32px; }
    .detail-sidebar { position:static; }
    .dl-specs { grid-template-columns:1fr 1fr; }
  }
`;
document.head.appendChild(style);

function PropertyDetailPage() {
  const [property, setProperty] = useState(null);
  const { id } = useParams();
  const { user } = useAuth();

  useEffect(() => {
    fetch(`http://localhost:5000/api/properties/${id}`)
      .then(r => r.json())
      .then(d => setProperty(d))
      .catch(() => {});
  }, [id]);

  const handleInquire = () => {
    if (!user) { alert('Please sign in to send an inquiry.'); return; }
    alert(`📞 Inquiry sent for "${property?.title}"!\nThe seller will contact you soon.`);
  };

  const handleMessage = () => {
    if (!user) { alert('Please sign in to send a message.'); return; }
    alert(`💬 Message sent for "${property?.title}"!\nYou'll receive a reply shortly.`);
  };

  if (!property) return (
    <div style={{minHeight:'100vh',background:'#f5f0e8',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'DM Sans,sans-serif',color:'#8a7a5a',fontSize:'14px',letterSpacing:'2px',textTransform:'uppercase'}}>
      Loading property…
    </div>
  );

  return (
    <div className="detail-root">
      <header className="detail-header">
        <div className="detail-logo">Delelaገዛ</div>
        <Link to="/" className="detail-nav-link">← Back to Home</Link>
      </header>

      <div className="detail-hero">
        <img
          src={property.images?.[0] || `https://placehold.co/1400x600/e8d5a0/5a4a2a?text=${encodeURIComponent(property.title||'Property')}`}
          alt={property.title} className="detail-hero-img"
        />
        <div className="detail-hero-overlay" />
        <span className="detail-hero-badge">{property.propertyType || 'Property'}</span>
        <div className="detail-hero-price">
          <span className="dhp-amount">ETB {property.price?.toLocaleString()}</span>
          <div className="dhp-label">per month</div>
        </div>
      </div>

      <div className="detail-layout">
        <div className="detail-left">
          <Link to="/" className="dl-back">← All Listings</Link>
          <h1 className="dl-title">{property.title}</h1>
          <p className="dl-loc">📍 {property.city}, {property.district}</p>
          <div className="dl-specs">
            {[
              ['🛏️', property.bedrooms||0, 'Bedrooms'],
              ['🛁', property.bathrooms||0, 'Bathrooms'],
              ['📐', `${property.area||0}m²`, 'Area'],
              ['🏠', property.propertyType||'Apt', 'Type'],
            ].map(([icon,val,label]) => (
              <div key={label} className="dls-item">
                <span className="dls-icon">{icon}</span>
                <span className="dls-val">{val}</span>
                <span className="dls-label">{label}</span>
              </div>
            ))}
          </div>
          <div className="dl-section">
            <h3 className="dl-section-title">About this Property</h3>
            <p className="dl-desc">{property.description || 'No description provided for this property.'}</p>
          </div>
          <div className="dl-section">
            <h3 className="dl-section-title">Location</h3>
            <p className="dl-desc">
              Located in {property.district}, {property.city}.
              {property.address && ` Full address: ${property.address}.`}
            </p>
          </div>
        </div>

        <div className="detail-sidebar">
          <div className="ds-card">
            <div className="ds-card-top">
              <div className="dsc-price">ETB {property.price?.toLocaleString()}</div>
              <div className="dsc-price-label">/ per month</div>
            </div>
            <div className="ds-card-body">
              <div className="ds-agent">
                <div className="ds-agent-avatar">🏡</div>
                <div>
                  <div className="ds-agent-name">Property Agent</div>
                  <div className="ds-agent-role">Delala 7H Verified</div>
                </div>
              </div>
              <button onClick={handleInquire} className="ds-inquire">📞 Inquire Now</button>
              <button onClick={handleMessage} className="ds-inquire-ghost">💬 Send Message</button>
              <p className="ds-note">Free consultation · No hidden fees · Verified listing</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetailPage;