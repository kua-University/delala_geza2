import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500&display=swap');

  .signup-root {
    min-height: 100vh; background: #f5f0e8;
    font-family: 'DM Sans', sans-serif;
    display: flex; align-items: stretch;
  }

  .signup-sidebar {
    width: 340px; flex-shrink: 0;
    background: #1a1208;
    padding: 48px 40px;
    display: flex; flex-direction: column; justify-content: space-between;
    position: relative; overflow: hidden;
  }
  .signup-sidebar::before {
    content: ''; position: absolute;
    bottom: -200px; left: -200px; width: 500px; height: 500px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(184,134,11,0.12) 0%, transparent 70%);
  }
  .sb-logo { font-family: 'Playfair Display', serif; font-size: 24px; font-weight: 900; color: #b8860b; }
  .sb-title { font-family: 'Playfair Display', serif; font-size: 38px; font-weight: 900; color: #f5f0e8; line-height: 1.1; letter-spacing: -1px; position: relative; z-index: 1; }
  .sb-title em { color: #b8860b; font-style: italic; }

  .role-selector { display: flex; flex-direction: column; gap: 10px; position: relative; z-index: 1; }
  .role-opt {
    display: flex; align-items: center; gap: 14px;
    padding: 14px 16px; border-radius: 4px;
    border: 1.5px solid rgba(184,134,11,0.2);
    cursor: pointer; transition: all 0.2s;
  }
  .role-opt:hover { border-color: #b8860b; background: rgba(184,134,11,0.05); }
  .role-opt.active { border-color: #b8860b; background: rgba(184,134,11,0.1); }
  .role-opt-icon { font-size: 22px; }
  .role-opt-name { font-size: 14px; font-weight: 500; color: #f5f0e8; }
  .role-opt-desc { font-size: 11px; color: #6b5a3a; margin-top: 1px; }
  .role-check { margin-left: auto; width: 18px; height: 18px; border-radius: 50%; background: #b8860b; display: flex; align-items: center; justify-content: center; font-size: 10px; opacity: 0; transition: opacity 0.2s; }
  .role-opt.active .role-check { opacity: 1; }

  .signup-main {
    flex: 1; padding: 60px;
    display: flex; align-items: flex-start; justify-content: center;
  }

  .sf-wrap { width: 100%; max-width: 480px; padding-top: 20px; }
  .sf-title { font-family: 'Playfair Display', serif; font-size: 36px; font-weight: 900; color: #1a1208; letter-spacing: -1px; margin-bottom: 6px; }
  .sf-sub { color: #8a7a5a; font-size: 14px; margin-bottom: 36px; }

  .sf-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .sf-group { margin-bottom: 20px; }
  .sf-label { display: block; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #6b5a3a; margin-bottom: 8px; font-weight: 500; }
  .sf-input {
    width: 100%; padding: 13px 16px;
    background: #fff; border: 1.5px solid #e0d5c0;
    border-radius: 3px; color: #1a1208;
    font-size: 15px; font-family: 'DM Sans', sans-serif;
    outline: none; transition: border-color 0.2s;
  }
  .sf-input:focus { border-color: #b8860b; }

  .sf-error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; padding: 12px 16px; border-radius: 3px; font-size: 13px; margin-bottom: 20px; }
  .sf-success { background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; padding: 12px 16px; border-radius: 3px; font-size: 13px; margin-bottom: 20px; }

  .sf-submit {
    width: 100%; padding: 15px;
    background: #1a1208; color: #f5f0e8;
    border: none; cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 12px; font-weight: 500; letter-spacing: 2px; text-transform: uppercase;
    border-radius: 3px; transition: background 0.2s; margin-top: 8px;
  }
  .sf-submit:hover { background: #b8860b; color: #1a1208; }

  .sf-footer { text-align: center; font-size: 14px; color: #8a7a5a; margin-top: 24px; }
  .sf-footer a { color: #b8860b; text-decoration: none; font-weight: 500; }

  @media (max-width: 900px) {
    .signup-root { flex-direction: column; }
    .signup-sidebar { width: 100%; }
    .signup-main { padding: 40px 24px; }
    .sf-row { grid-template-columns: 1fr; }
  }
`;
document.head.appendChild(style);

const ROLES = [
  { value: 'renter', icon: '🏠', name: 'I want to Rent', desc: 'Browse rental properties' },
  { value: 'buyer', icon: '💰', name: 'I want to Buy', desc: 'Purchase your dream home' },
  { value: 'seller', icon: '🏪', name: 'I want to Sell', desc: 'List & sell properties' },
];

function SignupPage() {
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '', confirmPassword: '', phone: '', role: 'renter' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const set = (k, v) => setFormData(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return; }
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: formData.fullName, email: formData.email, password: formData.password, phone: formData.phone, role: formData.role })
      });
      const data = await res.json();
      if (res.ok) { setSuccess('Account created! Redirecting to login...'); setTimeout(() => navigate('/login'), 2000); }
      else setError(data.error || 'Registration failed');
    } catch { setError('Connection error'); }
  };

  return (
    <div className="signup-root">
      {/* Sidebar */}
      <div className="signup-sidebar">
        <div className="sb-logo">Delelaገዛ</div>
        <div>
          <h2 className="sb-title">Join the <em>Community</em></h2>
        </div>
        <div>
          <p style={{fontSize:'11px',letterSpacing:'2px',textTransform:'uppercase',color:'#b8860b',marginBottom:'16px'}}>I am a...</p>
          <div className="role-selector">
            {ROLES.map(r => (
              <div key={r.value} className={`role-opt${formData.role === r.value ? ' active' : ''}`} onClick={() => set('role', r.value)}>
                <span className="role-opt-icon">{r.icon}</span>
                <div>
                  <div className="role-opt-name">{r.name}</div>
                  <div className="role-opt-desc">{r.desc}</div>
                </div>
                <div className="role-check">✓</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Form */}
      <div className="signup-main">
        <div className="sf-wrap">
          <h2 className="sf-title">Create Account</h2>
          <p className="sf-sub">Fill in your details to get started</p>

          {error && <div className="sf-error">{error}</div>}
          {success && <div className="sf-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="sf-row">
              <div className="sf-group">
                <label className="sf-label">Full Name</label>
                <input className="sf-input" type="text" placeholder="Abebe Kebede" onChange={e => set('fullName', e.target.value)} required />
              </div>
              <div className="sf-group">
                <label className="sf-label">Phone</label>
                <input className="sf-input" type="tel" placeholder="+251 9..." onChange={e => set('phone', e.target.value)} />
              </div>
            </div>
            <div className="sf-group">
              <label className="sf-label">Email Address</label>
              <input className="sf-input" type="email" placeholder="you@example.com" onChange={e => set('email', e.target.value)} required />
            </div>
            <div className="sf-row">
              <div className="sf-group">
                <label className="sf-label">Password</label>
                <input className="sf-input" type="password" placeholder="••••••••" onChange={e => set('password', e.target.value)} required />
              </div>
              <div className="sf-group">
                <label className="sf-label">Confirm</label>
                <input className="sf-input" type="password" placeholder="••••••••" onChange={e => set('confirmPassword', e.target.value)} required />
              </div>
            </div>
            <button type="submit" className="sf-submit">Create My Account</button>
          </form>
          <p className="sf-footer">Already have an account? <Link to="/login">Sign In</Link></p>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;