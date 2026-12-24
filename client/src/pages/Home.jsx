import React from 'react';
import { Link } from 'react-router-dom';
import { FileUp, ScanText, LineChart, ShieldAlert, QrCode, Users } from 'lucide-react';
import { Logo } from '../components/Logo';

const steps = [
  { icon: FileUp, title: 'Upload', body: 'Add a prescription, lab report, scan or discharge summary.' },
  { icon: ScanText, title: 'Check the source', body: 'MediSage reads it and links extracted values back to the original page.' },
  { icon: LineChart, title: 'Follow the trend', body: 'See biomarkers and treatments over time on one timeline.' },
];

const extras = [
  { icon: ShieldAlert, title: 'Drug safety checks', body: 'Flags listed drug interactions and recorded allergies.' },
  { icon: QrCode, title: 'Emergency pass', body: 'A QR card with your key medical details.' },
  { icon: Users, title: 'Family vaults', body: 'Switch between your records and your dependents’.' },
];

const Cards = ({ items }) => (
  <div className="lp-grid">
    {items.map(({ icon: Icon, title, body }) => (
      <article key={title} className="lp-card">
        <Icon size={22} aria-hidden="true" />
        <h3>{title}</h3>
        <p>{body}</p>
      </article>
    ))}
  </div>
);

export const Home = () => (
  <div className="lp">
    <div className="lp-hero">
      <header className="lp-nav">
        <Link to="/" aria-label="MediSage home" className="lp-brand"><Logo /></Link>
        <nav className="lp-mid">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
        </nav>
        <div className="lp-auth">
          <Link to="/login">Login</Link>
          <Link to="/register" className="lp-btn lp-btn-white">Sign up</Link>
        </div>
      </header>

      <h1>Your health,<br />not your folders</h1>
      <p>
        Upload reports and prescriptions into <strong>one private vault</strong>.<br />
        Trace values back to <strong>the original page</strong>.<br />
        See <strong>your trends over time</strong>.
      </p>
      <Link to="/register" className="lp-btn">Create your free vault</Link>

      <div className="lp-scene" aria-label="Illustration: a paper lab report becomes an organised record">
        <div className="lp-sheet lp-sheet-before">
          <span className="lp-tag">Paper report</span>
          {[82, 64, 91, 55, 76, 68].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}
        </div>
        <div className="lp-sheet lp-sheet-after">
          <span className="lp-tag">In your vault</span>
          <b>Blood test · Sample</b>
          <dl>
            <dt>HbA1c</dt><dd>5.6 %</dd>
            <dt>LDL</dt><dd>98 mg/dL</dd>
            <dt>Vitamin D</dt><dd>31 ng/mL</dd>
          </dl>
        </div>
        <div className="lp-folder"><span>MediSage vault</span></div>
      </div>
    </div>

    <main className="lp-wrap">
      <section id="how" className="lp-section">
        <h2>How it works</h2>
        <Cards items={steps} />
      </section>

      <section id="features" className="lp-section">
        <h2>Also in your vault</h2>
        <Cards items={extras} />
      </section>

      <section className="lp-cta">
        <h2>Start with one report.</h2>
        <Link to="/register" className="lp-btn">Get started</Link>
      </section>
    </main>

    <footer className="lp-wrap lp-foot">
      <span>© {new Date().getFullYear()} MediSage</span>
      <span>Not a substitute for advice from a doctor.</span>
    </footer>

    <style>{`
      .lp { background:#fff; color:#111; min-height:100vh; font-family:var(--font-sans); }
      .lp-wrap { max-width:1040px; margin:0 auto; padding:0 20px; }
      .lp a { text-decoration:none; color:inherit; white-space:nowrap; }
      .lp h1,.lp h2,.lp h3,.lp p { font-family:var(--font-sans); }
      .lp .lp-btn { display:inline-block; background:#080808; color:#fff; border-radius:999px; padding:15px 30px; font-size:16px; font-weight:600; }
      .lp-hero { margin:12px; border-radius:36px; overflow:hidden; text-align:center; color:#fff; background:linear-gradient(180deg,#4f8a78 0%,#86b8a4 55%,#d3e8dd 100%); }
      .lp-nav { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; padding:12px 12px 12px 24px; font-weight:600; font-size:15px; }
      .lp-brand { justify-self:start; filter:brightness(0) invert(1); }
      .lp-mid { display:flex; gap:28px; }
      .lp-auth { justify-self:end; display:flex; align-items:center; gap:24px; }
      .lp .lp-btn-white { background:#fff; color:#080808; }
      .lp .lp-hero h1 { color:#fff; font-size:clamp(40px,7.5vw,96px); line-height:.98; letter-spacing:-0.045em; font-weight:700; margin:64px 16px 0; }
      .lp .lp-hero p, .lp .lp-hero p strong { color:#fff; }
      .lp-hero p { font-size:clamp(16px,1.6vw,21px); line-height:1.5; margin:32px 16px 32px; }
      .lp-scene { position:relative; height:320px; max-width:680px; margin:40px auto 0; text-align:left; color:#1a3320; }
      .lp-sheet { position:absolute; top:24px; width:44%; height:280px; background:#fff; border-radius:18px; padding:30px 20px; box-shadow:0 12px 32px rgba(15,62,23,.14); }
      .lp-sheet-before { left:6%; transform:rotate(-5deg); }
      .lp-sheet-after { right:6%; transform:rotate(4deg); }
      .lp-sheet i { display:block; height:8px; border-radius:8px; background:#e3e8e5; margin-top:16px; }
      .lp-tag { position:absolute; top:-16px; left:18px; background:#fff; border-radius:999px; padding:7px 14px; font-size:13px; font-weight:700; box-shadow:0 4px 12px rgba(15,62,23,.14); white-space:nowrap; }
      .lp-sheet b { font-size:14px; }
      .lp-sheet dl { display:grid; grid-template-columns:1fr auto; gap:12px 8px; margin:18px 0 0; font-size:14px; }
      .lp-sheet dd { margin:0; font-weight:700; }
      .lp-folder { position:absolute; left:0; right:0; bottom:0; height:130px; background:#f7faf8; border-radius:24px 24px 0 0; box-shadow:0 -8px 24px rgba(15,62,23,.1); display:flex; align-items:center; justify-content:center; font-weight:700; color:#4f8a78; }
      .lp-folder::before { content:''; position:absolute; left:28px; bottom:100%; width:140px; height:22px; background:#f7faf8; border-radius:14px 14px 0 0; }
      .lp-section { padding:56px 0 0; }
      .lp h2 { font-size:30px; letter-spacing:-0.03em; font-weight:800; margin:0 0 24px; text-align:center; color:#111; }
      .lp-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
      .lp-card { background:#f6f7f9; border-radius:20px; padding:24px; }
      .lp-card h3 { font-size:17px; margin:14px 0 6px; color:#111; }
      .lp-card p { font-size:14px; color:#5b6472; line-height:1.55; margin:0; }
      .lp-cta { margin-top:72px; background:#ecf4fd; border-radius:28px; padding:48px 20px; text-align:center; }
      .lp-foot { display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; padding-top:32px; padding-bottom:32px; font-size:13px; color:#72747f; }
      @media (max-width:720px) { .lp-grid { grid-template-columns:1fr; } .lp-mid { display:none; } .lp-nav { display:flex; justify-content:space-between; padding-left:14px; font-size:14px; } .lp-auth { gap:12px; } .lp-brand { transform:scale(.78); transform-origin:left center; margin-right:-34px; } .lp .lp-btn-white { padding:9px 14px; font-size:14px; } .lp .lp-hero h1 { margin-top:40px; } .lp-sheet { padding:28px 12px; } .lp-sheet-before { left:3%; } .lp-sheet-after { right:3%; } }
    `}</style>
  </div>
);
