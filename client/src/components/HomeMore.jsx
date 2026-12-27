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
              <a href="#how">How it works</a>
              <a href="#features">Features</a>
              <a href="#records">Your records</a>
              <a href="#family">Family</a>
              <a href="#safety">Safety</a>
              <a href="#developer">Developer</a>
            </div>
            <div className="ms-foot-col">
              <span className="ms-foot-col-head">MediSage</span>
              <Link to="/register">Sign up</Link>
              <Link to="/login">Login</Link>
              <a href="#terms">Terms and Condition</a>
              <a href="#privacy">Privacy Policy</a>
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
    </footer>
  );
};
