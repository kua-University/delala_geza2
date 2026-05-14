import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }

  :root {
    --cream:#f5f0e8; --cream-dark:#ede5d4; --cream-deep:#e0d5c0;
    --ink:#1a1208; --ink-soft:#3a2e1a; --ink-muted:#6b5a3a; --ink-faint:#8a7a5a;
    --gold:#b8860b; --gold-light:#d4a017; --gold-faint:rgba(184,134,11,0.12);
    --border:rgba(180,140,60,0.18); --border-soft:rgba(180,140,60,0.10);
    --shadow-sm:0 2px 12px rgba(26,18,8,0.07);
    --shadow-md:0 8px 32px rgba(26,18,8,0.11);
  }

  .home-root { min-height:100vh; background:var(--cream); font-family:'DM Sans',sans-serif; color:var(--ink); overflow-x:hidden; }

  /* ── Header ── */
  .home-header {
    position:fixed; top:0; left:0; right:0; z-index:100;
    display:flex; justify-content:space-between; align-items:center;
    padding:0 48px; height:68px;
    background:rgba(245,240,232,0.94); backdrop-filter:blur(14px);
    border-bottom:1px solid var(--border-soft);
  }
  .home-logo {
    font-family:'Playfair Display',serif; font-size:24px; font-weight:900;
    background:linear-gradient(135deg,#b8860b,#8b6914);
    -webkit-background-clip:text; -webkit-text-fill-color:transparent;
  }
  .home-nav { display:flex; gap:32px; align-items:center; }
  .home-nav a { color:var(--ink-muted); text-decoration:none; font-size:13px; font-weight:500; letter-spacing:0.3px; transition:color 0.2s; }
  .home-nav a:hover { color:var(--gold); }
  .home-nav-cta {
    background:var(--ink); color:var(--cream) !important;
    padding:10px 24px; border-radius:2px;
    font-size:12px !important; letter-spacing:1.2px !important; text-transform:uppercase;
    transition:background 0.25s !important; border:none; cursor:pointer;
  }
  .home-nav-cta:hover { background:var(--gold) !important; color:var(--ink) !important; }

  /* ── Hero ── */
  .home-hero {
    min-height:100vh; display:grid; grid-template-columns:1fr 1fr;
    align-items:center; padding:120px 48px 80px; gap:64px; position:relative;
  }
  .home-hero::before {
    content:''; position:absolute; top:-80px; right:-160px;
    width:740px; height:740px; border-radius:50%;
    background:radial-gradient(circle,rgba(184,134,11,0.07) 0%,transparent 70%);
    pointer-events:none;
  }
  .hero-eyebrow { font-size:11px; font-weight:500; letter-spacing:3px; text-transform:uppercase; color:var(--gold); margin-bottom:20px; display:block; }
  .hero-title { font-family:'Playfair Display',serif; font-size:clamp(42px,5vw,70px); font-weight:900; line-height:1.04; letter-spacing:-2px; color:var(--ink); margin-bottom:24px; }
  .hero-title em { font-style:italic; color:var(--gold); }
  .hero-sub { font-size:16px; color:var(--ink-muted); line-height:1.75; max-width:440px; margin-bottom:44px; font-weight:300; }
  .hero-btns { display:flex; gap:14px; flex-wrap:wrap; }
  .btn-primary {
    background:var(--ink); color:var(--cream); padding:14px 32px; border:none; cursor:pointer;
    font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; letter-spacing:1.5px;
    text-transform:uppercase; text-decoration:none; display:inline-flex; align-items:center;
    border-radius:2px; transition:background 0.25s,color 0.25s;
  }
  .btn-primary:hover { background:var(--gold); color:var(--ink); }
  .btn-outline {
    background:transparent; color:var(--ink); padding:13px 32px; border:1.5px solid var(--ink);
    cursor:pointer; font-family:'DM Sans',sans-serif; font-size:12px; font-weight:500;
    letter-spacing:1.5px; text-transform:uppercase; text-decoration:none;
    display:inline-flex; align-items:center; border-radius:2px; transition:all 0.25s;
  }
  .btn-outline:hover { border-color:var(--gold); color:var(--gold); }

  .hero-visual { position:relative; height:580px; }
  .hero-img-main {
    width:100%; height:100%; object-fit:cover; border-radius:4px;
    filter:sepia(12%) contrast(1.05); box-shadow:32px 32px 0 rgba(184,134,11,0.11);
  }
  .hero-badge {
    position:absolute; bottom:-20px; left:-20px;
    background:var(--ink); color:var(--cream); padding:24px 28px; border-radius:4px;
  }
  .hero-badge-num { font-family:'Playfair Display',serif; font-size:36px; font-weight:900; display:block; color:var(--gold); }
  .hero-badge-txt { font-size:11px; letter-spacing:2px; text-transform:uppercase; color:var(--ink-faint); }

  /* ── Stats bar ── */
  .home-stats {
    display:grid; grid-template-columns:repeat(3,1fr); gap:0;
    border-top:1px solid var(--border); border-bottom:1px solid var(--border); margin:0 48px;
  }
  .stat-item { padding:40px; text-align:center; border-right:1px solid var(--border); }
  .stat-item:last-child { border-right:none; }
  .stat-num { font-family:'Playfair Display',serif; font-size:48px; font-weight:900; color:var(--gold); display:block; }
  .stat-label { font-size:11px; letter-spacing:2.5px; text-transform:uppercase; color:var(--ink-faint); margin-top:4px; }

  /* ── Listings ── */
  .home-listings { padding:80px 48px; }
  .section-header { display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:48px; }
  .section-eyebrow { font-size:11px; letter-spacing:3px; text-transform:uppercase; color:var(--gold); margin-bottom:8px; display:block; }
  .section-title { font-family:'Playfair Display',serif; font-size:40px; font-weight:900; letter-spacing:-1px; color:var(--ink); }
  .section-link { color:var(--gold); text-decoration:none; font-size:12px; letter-spacing:1px; text-transform:uppercase; border-bottom:1px solid currentColor; padding-bottom:2px; transition:opacity 0.2s; }
  .section-link:hover { opacity:0.7; }
  .listings-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:28px; }

  .prop-card {
    background:#fff; overflow:hidden; border-radius:4px; cursor:pointer;
    transition:transform 0.3s,box-shadow 0.3s; border:1px solid rgba(180,140,60,0.10);
  }
  .prop-card:hover { transform:translateY(-6px); box-shadow:0 24px 48px rgba(26,18,8,0.12); }
  .prop-img { width:100%; height:220px; object-fit:cover; filter:sepia(8%); }
  .prop-body { padding:24px; }
  .prop-type { font-size:10px; letter-spacing:2px; text-transform:uppercase; color:var(--gold); font-weight:600; margin-bottom:8px; }
  .prop-name { font-family:'Playfair Display',serif; font-size:20px; font-weight:700; margin-bottom:6px; color:var(--ink); }
  .prop-loc { font-size:13px; color:var(--ink-faint); margin-bottom:16px; }
  .prop-footer { display:flex; justify-content:space-between; align-items:center; padding-top:16px; border-top:1px solid var(--cream-dark); }
  .prop-price { font-family:'Playfair Display',serif; font-size:22px; font-weight:700; color:var(--ink); }
  .prop-price span { font-size:12px; font-family:'DM Sans',sans-serif; font-weight:400; color:var(--ink-faint); }
  .prop-view-btn {
    background:var(--ink); color:var(--cream); border:none; padding:9px 20px;
    font-size:11px; letter-spacing:1.5px; text-transform:uppercase; cursor:pointer;
    border-radius:2px; font-family:'DM Sans',sans-serif; transition:background 0.2s;
  }
  .prop-view-btn:hover { background:var(--gold); color:var(--ink); }

  /* ── Role cards ── */
  .home-roles {
    padding:0; background:var(--ink);
    display:grid; grid-template-columns:repeat(3,1fr); gap:2px;
  }
  .role-card { padding:60px 40px; position:relative; overflow:hidden; transition:background 0.3s; cursor:pointer; }
  .role-card.buyer  { background:#2a1f0e; }
  .role-card.renter { background:#1a2218; }
  .role-card.seller { background:#1a1f2a; }
  .role-card:hover  { background:var(--gold); }
  .role-card:hover .role-title, .role-card:hover .role-desc { color:var(--ink) !important; }
  .role-card:hover .role-link { color:var(--ink); border-color:var(--ink); }
  .role-icon { font-size:40px; margin-bottom:24px; display:block; }
  .role-title { font-family:'Playfair Display',serif; font-size:28px; font-weight:700; color:var(--cream); margin-bottom:12px; transition:color 0.3s; }
  .role-desc { font-size:14px; color:#a09070; line-height:1.7; margin-bottom:28px; transition:color 0.3s; }
  .role-link { color:var(--gold); text-decoration:none; font-size:12px; letter-spacing:2px; text-transform:uppercase; border-bottom:1px solid var(--gold); padding-bottom:2px; transition:all 0.2s; }

  /* ── Footer ── */
  .home-footer { padding:40px 48px; background:#0e0b06; display:flex; justify-content:space-between; align-items:center; }
  .footer-logo { font-family:'Playfair Display',serif; font-size:20px; font-weight:900; color:var(--gold); }
  .footer-txt { font-size:12px; color:#5a4a2a; letter-spacing:1px; }

  @media(max-width:900px){
    .home-header { padding:0 20px; height:60px; }
    .home-hero { grid-template-columns:1fr; padding:100px 24px 60px; gap:40px; }
    .hero-visual { height:320px; }
    .home-stats { grid-template-columns:1fr; margin:0 24px; }
    .stat-item { border-right:none; border-bottom:1px solid var(--border); }
    .home-listings { padding:60px 24px; }
    .listings-grid { grid-template-columns:1fr; }
    .home-roles { grid-template-columns:1fr; }
    .home-footer { flex-direction:column; gap:12px; padding:32px 24px; text-align:center; }
  }
`;
document.head.appendChild(style);

function HomePage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetch('http://localhost:5000/api/properties')
      .then(r => r.json())
      .then(d => { setProperties(d.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const getDashLink = () => {
    if (!user) return '/login';
    if (user.role === 'buyer')  return '/browse';
    if (user.role === 'seller') return '/listing';
    if (user.role === 'admin')  return '/admin';
    return '/dashboard';
  };

  return (
    <div className="home-root">
      <header className="home-header">
        <div className="home-logo">Delelaገዛ</div>
        <nav className="home-nav">
          <Link to="/">Home</Link>
          <Link to="/browse">Browse</Link>
          <Link to="/listing">List Property</Link>
          <Link to={getDashLink()} className="home-nav-cta">
            {user ? 'My Dashboard' : 'Sign In'}
          </Link>
        </nav>
      </header>

      <section className="home-hero">
        <div>
          <span className="hero-eyebrow">Ethiopia's Premier Property Platform</span>
          <h1 className="hero-title">Find Your <em>Perfect</em> Home</h1>
          <p className="hero-sub">
            Discover verified properties across Ethiopia. Whether you're buying, renting, or selling — we connect you with the right opportunity.
          </p>
          <div className="hero-btns">
            <Link to="/browse" className="btn-primary">Browse Listings</Link>
            <Link to={user ? '/listing' : '/login'} className="btn-outline">List a Property</Link>
          </div>
        </div>
        <div className="hero-visual">
          <img src="https://placehold.co/700x580/e8d5a0/5a4a2a?text=Ethiopian+Homes" alt="Beautiful Ethiopian home" className="hero-img-main" />
          <div className="hero-badge">
            <span className="hero-badge-num">500+</span>
            <span className="hero-badge-txt">Verified Listings</span>
          </div>
        </div>
      </section>

      <div className="home-stats">
        {[['2,400+','Happy Clients'],['15','Ethiopian Cities'],['98%','Satisfaction Rate']].map(([n,l]) => (
          <div key={l} className="stat-item">
            <span className="stat-num">{n}</span>
            <span className="stat-label">{l}</span>
          </div>
        ))}
      </div>

      <section className="home-listings">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Curated Selection</span>
            <h2 className="section-title">Featured Listings</h2>
          </div>
          <Link to="/browse" className="section-link">View All →</Link>
        </div>
        <div className="listings-grid">
          {loading
            ? [1,2,3].map(i => <div key={i} className="prop-card" style={{height:'360px',background:'var(--cream-dark)'}}/>)
            : properties.slice(0,3).map(p => (
              <div key={p.id} className="prop-card">
                <img src={p.images?.[0] || `https://placehold.co/600x400/e8d5a0/5a4a2a?text=${encodeURIComponent(p.title||'Property')}`} alt={p.title} className="prop-img" />
                <div className="prop-body">
                  <div className="prop-type">{p.propertyType || 'Apartment'}</div>
                  <div className="prop-name">{p.title}</div>
                  <div className="prop-loc">📍 {p.city}, {p.district}</div>
                  <div className="prop-footer">
                    <div className="prop-price">ETB {p.price?.toLocaleString()} <span>/mo</span></div>
                    <Link to={`/property/${p.id}`}><button className="prop-view-btn">View</button></Link>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>

      <section className="home-roles">
        {[
          { cls:'buyer',  icon:'💰', title:'Buy a Property',  desc:'Explore premium properties for sale across Ethiopia. Find your forever home or investment opportunity.', link:'/browse',  label:'Start Browsing' },
          { cls:'renter', icon:'🏠', title:'Rent a Home',     desc:'Find quality rental properties with flexible terms. From studios to villas — every lifestyle covered.',  link:'/browse',  label:'Browse Rentals' },
          { cls:'seller', icon:'🏪', title:'Sell or List',    desc:'Reach thousands of verified buyers and renters. List your property and close deals faster.',              link:'/listing', label:'List Now' },
        ].map(r => (
          <div key={r.cls} className={`role-card ${r.cls}`}>
            <span className="role-icon">{r.icon}</span>
            <h3 className="role-title">{r.title}</h3>
            <p className="role-desc">{r.desc}</p>
            <Link to={r.link} className="role-link">{r.label} →</Link>
          </div>
        ))}
      </section>

      <footer className="home-footer">
        <div className="footer-logo">Delelaገዛ</div>
        <div className="footer-txt">© 2025 Delala 7H · Ethiopia's Home Platform</div>
      </footer>
    </div>
  );
}

export default HomePage;