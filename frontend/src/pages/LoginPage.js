import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500&display=swap');

  .login-root {
    min-height: 100vh;
    display: grid; grid-template-columns: 1fr 1fr;
    font-family: 'DM Sans', sans-serif;
  }

  .login-left {
    background: #1a1208;
    padding: 60px;
    display: flex; flex-direction: column;
    justify-content: space-between;
    position: relative; overflow: hidden;
  }
  .login-left::before {
    content: '';
    position: absolute; top: -200px; left: -200px;
    width: 600px; height: 600px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(184,134,11,0.15) 0%, transparent 70%);
  }
  .login-left::after {
    content: '';
    position: absolute; bottom: -100px; right: -100px;
    width: 400px; height: 400px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(184,134,11,0.08) 0%, transparent 70%);
  }

  .ll-logo { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 900; color: #b8860b; position: relative; z-index: 1; }
  
  .ll-center { position: relative; z-index: 1; }
  .ll-eyebrow { font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #b8860b; margin-bottom: 16px; display: block; }
  .ll-title { font-family: 'Playfair Display', serif; font-size: 52px; font-weight: 900; color: #f5f0e8; line-height: 1.05; letter-spacing: -1.5px; margin-bottom: 20px; }
  .ll-title em { font-style: italic; color: #b8860b; }
  .ll-desc { font-size: 15px; color: #8a7a5a; line-height: 1.8; max-width: 380px; font-weight: 300; }

  .ll-features { display: flex; flex-direction: column; gap: 16px; position: relative; z-index: 1; }
  .ll-feature { display: flex; align-items: center; gap: 12px; }
  .ll-feature-dot { width: 6px; height: 6px; border-radius: 50%; background: #b8860b; flex-shrink: 0; }
  .ll-feature-txt { font-size: 13px; color: #6b5a3a; letter-spacing: 0.5px; }

  .login-right {
    background: #f5f0e8;
    display: flex; align-items: center; justify-content: center;
    padding: 60px;
  }

  .login-form-wrap { width: 100%; max-width: 420px; }
  .lf-title { font-family: 'Playfair Display', serif; font-size: 36px; font-weight: 900; color: #1a1208; margin-bottom: 6px; letter-spacing: -1px; }
  .lf-sub { font-size: 14px; color: #8a7a5a; margin-bottom: 36px; }

  .lf-label { display: block; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #6b5a3a; margin-bottom: 8px; font-weight: 500; }
  .lf-input {
    width: 100%; padding: 14px 16px;
    background: #fff; border: 1.5px solid #e0d5c0;
    border-radius: 3px; color: #1a1208;
    font-size: 15px; font-family: 'DM Sans', sans-serif;
    transition: border-color 0.2s;
    outline: none; margin-bottom: 24px;
  }
  .lf-input:focus { border-color: #b8860b; }

  .lf-error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; padding: 12px 16px; border-radius: 3px; font-size: 13px; margin-bottom: 20px; }

  .lf-submit {
    width: 100%; padding: 15px;
    background: #1a1208; color: #f5f0e8;
    border: none; cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 12px; font-weight: 500; letter-spacing: 2px; text-transform: uppercase;
    border-radius: 3px; transition: background 0.2s;
  }
  .lf-submit:hover { background: #b8860b; color: #1a1208; }

  .lf-divider { text-align: center; margin: 28px 0; position: relative; }
  .lf-divider::before { content: ''; position: absolute; top: 50%; left: 0; right: 0; height: 1px; background: #e0d5c0; }
  .lf-divider span { background: #f5f0e8; padding: 0 16px; color: #a09070; font-size: 12px; position: relative; z-index: 1; }

  .lf-footer { text-align: center; font-size: 14px; color: #8a7a5a; }
  .lf-footer a { color: #b8860b; text-decoration: none; font-weight: 500; }

  .demo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 24px; }
  .demo-chip {
    background: #fff; border: 1px solid #e0d5c0; border-radius: 3px;
    padding: 10px 12px; font-size: 11px; color: #6b5a3a; letter-spacing: 0.3px;
    cursor: pointer; transition: all 0.2s; text-align: left;
  }
  .demo-chip:hover { border-color: #b8860b; background: #fdf8ef; }
  .demo-chip strong { display: block; color: #1a1208; margin-bottom: 2px; font-size: 12px; }

  @media (max-width: 768px) {
    .login-root { grid-template-columns: 1fr; }
    .login-left { display: none; }
    .login-right { padding: 40px 24px; }
  }
`;
document.head.appendChild(style);

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const demos = [
    { label: '🏠 Renter', email: 'renter@test.com' },
    { label: '🏪 Seller', email: 'seller@test.com' },
    { label: '💰 Buyer', email: 'buyer@test.com' },
    { label: '👑 Admin', email: 'admin@test.com' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.accessToken);
        login(data.user);
        if (data.user.role === 'buyer') navigate('/browse');
        else if (data.user.role === 'seller') navigate('/listing');
        else if (data.user.role === 'admin') navigate('/admin');
        else navigate('/dashboard');
      } else {
        setError(data.error || 'Invalid email or password');
      }
    } catch {
      setError('Connection error. Make sure backend is running.');
    }
  };

  return (
    <div className="login-root">
      {/* Left Panel */}
      <div className="login-left">
        <div className="ll-logo">Delelaገዛ</div>
        <div className="ll-center">
          <span className="ll-eyebrow">Welcome Back</span>
          <h2 className="ll-title">Your <em>Home</em><br />Awaits</h2>
          <p className="ll-desc">Ethiopia's most trusted real estate platform. Connect with buyers, renters, and sellers across the country.</p>
        </div>
        <div className="ll-features">
          {['500+ verified listings across 15 cities','Secure & transparent transactions','Dedicated support for every user'].map(f => (
            <div key={f} className="ll-feature">
              <div className="ll-feature-dot"/>
              <span className="ll-feature-txt">{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="login-right">
        <div className="login-form-wrap">
          <h2 className="lf-title">Sign In</h2>
          <p className="lf-sub">Access your Delelaገዛ account</p>

          {error && <div className="lf-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label className="lf-label">Email Address</label>
            <input type="email" className="lf-input" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
            <label className="lf-label">Password</label>
            <input type="password" className="lf-input" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
            <button type="submit" className="lf-submit">Sign In to Account</button>
          </form>

          <div className="lf-divider"><span>Quick Demo Access</span></div>
          <div className="demo-grid">
            {demos.map(d => (
              <button key={d.email} className="demo-chip" onClick={() => { setEmail(d.email); setPassword('password123'); }}>
                <strong>{d.label}</strong>
                {d.email}
              </button>
            ))}
          </div>

          <p className="lf-footer" style={{marginTop:'28px'}}>
            Don't have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;