import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, FileDown, Languages, QrCode, Users, ScanText, ArrowRight, Lock, KeyRound, Cookie, Github, Linkedin, Mail, ShieldPlus, Check } from 'lucide-react';
import { Logo } from './Logo';
import { StethoscopeArt, PadlockArt } from './HomeArt';
import { DeveloperCard } from './DeveloperCard';

const terms = [
  ['HbA1c', 'Reflects your average blood sugar over roughly the past three months.'],
  ['LDL cholesterol', 'Often called “bad” cholesterol. High levels can build up in arteries.'],
  ['TSH', 'A hormone test used to check how the thyroid is working.'],
];

const features = [
  [ScanText, 'Read from the page', 'Upload a PDF or photo and key values are picked out for you to check.'],
  [Bell, 'Reminders', 'Keep medicines and follow-ups from slipping your mind.'],
  [FileDown, 'Take it with you', 'Export your history as a FHIR bundle for systems that accept it.'],
  [QrCode, 'Emergency pass', 'Put your key medical details behind a QR code.'],
  [Users, 'Family profiles', 'Keep separate records for the people you look after.'],
  [Languages, 'Your language', 'Switch the interface language, including Hindi.'],
];

const family = [
  ['Add a family member', 'Create a profile for a parent, child or partner you care for.'],
  ['Upload their records', 'Reports and prescriptions stay under their own profile.'],
  ['Switch in one tap', 'Move between profiles without mixing up anyone’s history.'],
];

const safety = [
  [Lock, 'Files encrypted at rest', 'Uploaded documents are stored with AES-256-GCM encryption.'],
  [KeyRound, 'Passwords are hashed', 'Your password is stored as a bcrypt hash, not as plain text.'],
  [Cookie, 'Protected sessions', 'Sign-in cookies are HTTP-only, so page scripts cannot read them.'],
];

export const HomeMore = () => {
  const [step, setStep] = useState(0);
  return (
    <>
      <section className="lp-section lp-center">
        <h2>Medical words, made plain</h2>
        <p className="lp-lead">Know what the terms on your report <strong>actually mean</strong>.</p>
        <div className="lp-terms">
          {terms.map(([name, meaning]) => (
            <article key={name}><b>{name}</b><span>{meaning}</span></article>
          ))}
        </div>
      </section>

      <section className="lp-section">
        <h2>Less sorting,<br />more knowing</h2>
        <div className="lp-three">
          {features.map(([Icon, title, body]) => (
            <article key={title} className="lp-tile">
              <span><Icon size={20} aria-hidden="true" /></span>
              <h4>{title}</h4>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="family" className="lp-section">
        <h2>Look after your family<br />from one account</h2>
        <div className="lp-steps">
          {family.map(([title, body], i) => (
            <button key={title} type="button" aria-pressed={step === i} onClick={() => setStep(i)}>
              <em>{i + 1}</em>
              <b>{title}</b>
              <span>{body}</span>
            </button>
          ))}
        </div>
        <button type="button" className="lp-next" aria-label="Next step" onClick={() => setStep((step + 1) % family.length)}>
          <ArrowRight size={20} />
        </button>
      </section>

      <section className="lp-section">
        <div className="lp-rings">
          <StethoscopeArt />
          <h2>Made for patients and<br />the people who care for them</h2>
        </div>
      </section>

      <section id="safety" className="lp-section lp-center">
        <h2>How your data is protected</h2>
        <div className="lp-three lp-left">
          {safety.map(([Icon, title, body]) => (
            <article key={title} className="lp-tile">
              <span><Icon size={20} aria-hidden="true" /></span>
              <h4>{title}</h4>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <p className="lp-note">AI features may send details from your records to an outside AI provider.</p>
        <PadlockArt />
      </section>

      <section id="devices" className="lp-section lp-center">
        <h2>Open it wherever<br />you are</h2>
        <p className="lp-lead">MediSage runs in the browser. <strong>Sign in on your phone or laptop</strong> to reach your vault.</p>
        <Link to="/register" className="lp-btn">Create your free vault</Link>
        <div className="lp-devices" aria-hidden="true">
          {['phone', 'laptop', 'tablet'].map((d) => (
            <div key={d} className={`lp-device lp-${d}`}>
              <small>My records</small>
              {[90, 65, 78, 52, 84].map((w) => <i key={w} style={{ width: `${w}%` }} />)}
            </div>
          ))}
        </div>
      </section>
      <DeveloperCard />
    </>
  );
};

export const HomeFooter = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="ms-foot-wrap">
      <div className="ms-foot-grid">
        {/* Left Blue Brand Card */}
        <div className="ms-foot-brand">
          <Link to="/" aria-label="MediSage home" className="ms-foot-logo">
            <Logo />
          </Link>

          <div className="ms-foot-brand-bottom">
            <p className="ms-foot-tagline">
              Your health records,<br />
              <span>powered by AI.</span>
            </p>
            <div className="ms-foot-social-row">
              <span className="ms-foot-hand">Stay in touch!</span>
              <div className="ms-foot-socials">
                <a href="mailto:hello@medisage.health" aria-label="Email MediSage">
                  <Mail size={16} />
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <Linkedin size={16} />
                </a>
                <a href="https://github.com/yashsinghal1234/medisage" target="_blank" rel="noreferrer" aria-label="GitHub">
                  <Github size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Light Gray Links + Newsletter Card */}
        <div className="ms-foot-panel">
          {/* Floating Glossy Blue App Icon Tile */}
          <div className="ms-foot-badge-wrap" aria-hidden="true">
            <div className="ms-foot-badge">
              <ShieldPlus size={36} strokeWidth={2.2} color="#ffffff" />
            </div>
            <span className="ms-foot-badge-note">Feeling healthy?</span>
          </div>

          <div className="ms-foot-cols">
            <div className="ms-foot-col">
              <span className="ms-foot-col-head">Navigation</span>
              <Link to="/#how">How it works</Link>
              <Link to="/#features">Features</Link>
              <Link to="/#records">Your records</Link>
              <Link to="/#family">Family</Link>
              <Link to="/#developer">Developer</Link>
            </div>
            <div className="ms-foot-col">
              <span className="ms-foot-col-head">MediSage</span>
              <Link to="/register">Sign up</Link>
              <Link to="/login">Login</Link>
              <Link to="/terms">Terms and Condition</Link>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/security">Security</Link>
            </div>
          </div>

          <div className="ms-foot-bottom">
            <div className="ms-foot-copy">
              © {new Date().getFullYear()} MediSage. All rights reserved.
              <br />
              <span>Not a substitute for advice from a doctor.</span>
            </div>

            <div className="ms-foot-news">
              <div className="ms-foot-news-title">
                <span>Health moves fast.</span>
                <strong>Stay ahead with MediSage.</strong>
              </div>
              {subscribed ? (
                <div className="ms-foot-sub-ok">
                  <Check size={15} /> Subscribed! We&apos;ll keep you posted.
                </div>
              ) : (
                <form className="ms-foot-form" onSubmit={handleSubscribe}>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address"
                    aria-label="Email address"
                  />
                  <button type="submit">Subscribe</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Giant Faded Watermark Wordmark */}
      <div className="ms-foot-watermark" aria-hidden="true">MediSage</div>
      <style>{`
        .ms-foot-wrap { width:100%; max-width:none; margin:72px auto 0; padding:38px clamp(20px, 4vw, 64px) 0; position:relative; overflow-x:clip; overflow-y:visible; box-sizing:border-box; font-family:'Open Runde', var(--font-sans); }
        .ms-foot-grid { display:grid; grid-template-columns:minmax(320px, 30%) 1fr; gap:18px; position:relative; z-index:2; }
        .ms-foot-brand { background:linear-gradient(155deg,#08287c 0%,#1555c2 52%,#3a95f0 100%); border-radius:22px; padding:26px 26px 24px; color:#fff; display:flex; flex-direction:column; justify-content:space-between; min-height:330px; box-sizing:border-box; }
        .ms-foot-logo { display:inline-flex; filter:brightness(0) invert(1); align-self:flex-start; }
        .ms-foot-brand-bottom { display:flex; flex-direction:column; gap:20px; }
        .ms-foot-tagline { font-family:'Open Runde', var(--font-sans); font-size:20px; line-height:1.3; font-weight:500; color:#fff; margin:0; letter-spacing:-0.02em; }
        .ms-foot-tagline span { color:rgba(255,255,255,0.68); }
        .ms-foot-social-row { display:flex; align-items:center; justify-content:space-between; gap:12px; }
        .ms-foot-hand { font-family:'Caveat', cursive; font-size:22px; color:#fff; line-height:1; }
        .ms-foot-socials { display:flex; align-items:center; gap:8px; }
        .ms-foot-socials a { width:34px; height:34px; border-radius:9px; background:#0d1321; color:#fff; display:inline-flex; align-items:center; justify-content:center; transition:transform .15s ease; }
        .ms-foot-socials a:hover { transform:translateY(-2px); }
        .ms-foot-panel { background:#f3f4f6; border-radius:22px; padding:28px 30px 24px; position:relative; display:flex; flex-direction:column; justify-content:space-between; min-height:330px; box-sizing:border-box; }
        .ms-foot-badge-wrap { position:absolute; top:-26px; right:30px; display:flex; flex-direction:column; align-items:center; pointer-events:none; }
        .ms-foot-badge { width:84px; height:84px; border-radius:22px; background:linear-gradient(145deg,#3fa3ff 0%,#1562d6 55%,#09369c 100%); box-shadow:0 16px 32px rgba(17,67,168,0.28), inset 0 2px 3px rgba(255,255,255,0.45); border:2px solid rgba(255,255,255,0.55); display:flex; align-items:center; justify-content:center; transform:rotate(-10deg); }
        .ms-foot-badge-note { font-family:'Caveat', cursive; font-size:17px; color:#606470; margin-top:4px; transform:rotate(-4deg); white-space:nowrap; }
        .ms-foot-cols { display:flex; gap:68px; flex-wrap:wrap; padding-right:120px; }
        .ms-foot-col { display:flex; flex-direction:column; gap:10px; }
        .ms-foot-col-head { font-family:'Caveat', cursive; font-size:21px; color:#868b96; margin-bottom:2px; }
        .ms-foot-col a { font-size:15px; font-weight:500; color:#111827; text-decoration:none; }
        .ms-foot-col a:hover { color:#1562d6; }
        .ms-foot-bottom { display:flex; align-items:flex-end; justify-content:space-between; gap:20px; flex-wrap:wrap; margin-top:34px; }
        .ms-foot-copy { font-size:12px; color:#8a8f9a; line-height:1.45; }
        .ms-foot-copy span { color:#9ca3af; }
        .ms-foot-news { width:100%; max-width:320px; }
        .ms-foot-news-title { display:flex; flex-direction:column; font-size:17px; line-height:1.25; margin-bottom:10px; letter-spacing:-0.02em; }
        .ms-foot-news-title span { color:#6b7280; font-weight:500; }
        .ms-foot-news-title strong { color:#111827; font-weight:600; }
        .ms-foot-form { display:flex; align-items:center; background:#fff; border-radius:999px; padding:5px 5px 5px 16px; box-shadow:0 2px 10px rgba(0,0,0,0.04); border:1px solid #e5e7eb; }
        .ms-foot-form input { flex:1; min-width:0; border:none; outline:none; background:transparent; font-size:13.5px; color:#111827; font-family:'Open Runde', var(--font-sans); }
        .ms-foot-form input::placeholder { color:#9ca3af; }
        .ms-foot-form button { border:none; background:#141416; color:#fff; border-radius:999px; padding:9px 18px; font-size:13px; font-weight:600; cursor:pointer; font-family:'Open Runde', var(--font-sans); flex-shrink:0; }
        .ms-foot-sub-ok { display:inline-flex; align-items:center; gap:6px; background:#e7f6ec; color:#0f3e17; font-size:13px; font-weight:600; padding:9px 14px; border-radius:999px; }
        .ms-foot-watermark { font-family:'Open Runde', var(--font-sans); font-weight:700; font-size:clamp(64px, 16vw, 220px); line-height:0.84; letter-spacing:-0.055em; text-align:center; color:#f1f2f4; margin-top:-6px; user-select:none; pointer-events:none; }
        @media (max-width:860px) {
          .ms-foot-grid { grid-template-columns:1fr; }
          .ms-foot-brand { min-height:240px; }
          .ms-foot-panel { min-height:auto; padding:26px 20px 22px; }
          .ms-foot-badge-wrap { top:-22px; right:16px; }
          .ms-foot-badge { width:66px; height:66px; border-radius:18px; }
          .ms-foot-cols { gap:36px; padding-right:84px; }
          .ms-foot-bottom { flex-direction:column; align-items:flex-start; }
          .ms-foot-news { max-width:none; order:-1; }
          .ms-foot-watermark { font-size:18vw; margin-top:4px; }
        }
      `}</style>
    </footer>
  );
};
