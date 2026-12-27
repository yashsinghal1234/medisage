import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileUp, FileText, Sparkles, ScanText, ShieldAlert, ChevronRight, Check } from 'lucide-react';
import { Logo } from '../components/Logo';
import { HomeMore, HomeFooter } from '../components/HomeMore';
import '@fontsource/open-runde/400.css';
import '@fontsource/open-runde/500.css';
import '@fontsource/open-runde/600.css';
import '@fontsource/open-runde/700.css';
import '@fontsource/caveat/400.css';

const Card = ({ icon: Icon, label, title, to, children }) => (
  <article className="lp-card">
    <span className="lp-chip"><Icon size={18} aria-hidden="true" />{label}</span>
    <h3>{title}</h3>
    <div className="lp-demo">{children}</div>
    <Link to={to} className="lp-more">Open {label}<ChevronRight size={16} /></Link>
  </article>
);

const demos = {
  upload: {
    label: 'Upload', icon: FileUp,
    steps: ['Choose a PDF or photo of your report', 'MediSage reads the text and picks out key values', 'The record is added to your timeline'],
  },
  ask: {
    label: 'AI Insights', icon: Sparkles,
    steps: ['Ask a question in plain words', 'Get a summary drawn from your records', 'Take your questions to your doctor'],
  },
};

const HowItWorks = () => {
  const [tab, setTab] = useState('upload');
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((n) => (n + 1) % 3), 2200);
    return () => clearInterval(id);
  }, [tab]);
  return (
    <section id="how" className="lp-section">
      <h2>How MediSage works</h2>
      <div className="lp-tabs">
        {Object.entries(demos).map(([key, { label, icon: Icon }]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => { setTab(key); setStep(0); }}>
            <Icon size={17} />{label}
          </button>
        ))}
      </div>
      <div className="lp-screen">
        {demos[tab].steps.map((text, i) => (
          <div key={text} className={`lp-step ${i <= step ? 'on' : ''}`}>
            <span>{i < step ? <Check size={15} /> : i + 1}</span>{text}
          </div>
        ))}
      </div>
    </section>
  );
};

export const Home = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
  <div className="lp">
    <div className="lp-hero">
      <header className={`lp-nav ${scrolled ? 'solid' : ''}`}>
        <Link to="/" aria-label="MediSage home" className="lp-brand"><Logo /></Link>
        <nav className="lp-mid">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#records">Your records</a>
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
          <p className="lp-hand">Blood test, sample<br />HbA1c 5.6 %<br />LDL 98 mg/dL<br />Vit D 31 ng/mL<br />review in 3 months</p>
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
      <section id="features" className="lp-section lp-pair">
        <Card icon={FileText} label="Vault" to="/register" title="Keep every report and prescription together">
          <div className="lp-row"><span><b>Upload a lab report</b>Choose a file</span><span><b>Upload a prescription</b>Choose a file</span></div>
          <div className="lp-files"><span><FileText size={30} />Lab report</span><span><FileText size={30} />Prescription</span></div>
        </Card>
        <Card icon={Sparkles} label="AI Insights" to="/register" title="Ask about your records in plain language">
          <div className="lp-pop">
            <p>How has my HbA1c changed this year?</p>
            <div className="lp-answer">Sample answer: it moved from 6.1% to 5.6% across your last two reports.</div>
          </div>
        </Card>
      </section>

      <HowItWorks />

      <section id="records" className="lp-section">
        <h2>Understanding your records<br />just got simpler</h2>
        <div className="lp-pair">
          <Card icon={ScanText} label="Source view" to="/register" title="See where each value came from on the page">
            <div className="lp-pop">
              <p>Haemoglobin&nbsp; 13.8 g/dL</p>
              <p><mark>HbA1c&nbsp; 5.6 %</mark></p>
              <p>LDL cholesterol&nbsp; 98 mg/dL</p>
              <div className="lp-answer">HbA1c found on page 1 (sample)</div>
            </div>
          </Card>
          <Card icon={ShieldAlert} label="Safety check" to="/register" title="Spot interactions between your medicines">
            <div className="lp-pop">
              <p><b>Warfarin</b> + <b>Aspirin</b></p>
              <div className="lp-answer lp-warn">Can raise bleeding risk. Ask your doctor or pharmacist.</div>
            </div>
          </Card>
        </div>
      </section>
      <HomeMore />
    </main>

    <HomeFooter />

    <style>{`
      .lp { background:#fff; color:#111; min-height:100vh; font-family:var(--font-sans); }
      .lp-wrap { max-width:1040px; margin:0 auto; padding:0 20px; }
      .lp a { text-decoration:none; color:inherit; white-space:nowrap; }
      .lp h1,.lp h2,.lp h3,.lp p { font-family:var(--font-sans); }
      .lp .lp-btn { display:inline-block; background:#080808; color:#fff; border-radius:999px; padding:15px 30px; font-size:16px; font-weight:600; }
      .lp-hero { margin:12px; border-radius:36px; overflow:hidden; text-align:center; color:#fff; background:linear-gradient(180deg,#3f78c4 0%,#7fb0e6 55%,#e7f2fe 100%); }
      .lp-nav { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; padding:12px 12px 12px 24px; font-weight:600; font-size:15px; }
      .lp-brand { justify-self:start; filter:brightness(0) invert(1); }
      .lp-mid { display:flex; gap:28px; }
      .lp-auth { justify-self:end; display:flex; align-items:center; gap:24px; }
      .lp .lp-btn-white { background:#fff; color:#080808; }
      .lp .lp-hero h1 { color:#fff; font-size:clamp(40px,7.5vw,96px); line-height:.98; letter-spacing:-0.045em; font-weight:700; margin:64px 16px 0; }
      .lp .lp-hero p, .lp .lp-hero p strong { color:#fff; }
      .lp-hero p { font-size:clamp(16px,1.6vw,21px); line-height:1.5; margin:32px 16px 32px; }
      .lp-scene { position:relative; height:320px; max-width:680px; margin:40px auto 0; text-align:left; color:#111827; }
      .lp-sheet { position:absolute; top:24px; width:44%; height:280px; background:#fff; border-radius:18px; padding:30px 20px; box-shadow:0 12px 32px rgba(21,56,110,.14); }
      .lp-sheet-before { left:6%; transform:rotate(-5deg); }
      .lp-sheet-after { right:6%; transform:rotate(4deg); }
      .lp-sheet i { display:block; height:8px; border-radius:8px; background:#e4e8ee; margin-top:16px; }
      .lp-tag { position:absolute; top:-16px; left:18px; background:#fff; border-radius:999px; padding:7px 14px; font-size:13px; font-weight:700; box-shadow:0 4px 12px rgba(21,56,110,.14); white-space:nowrap; }
      .lp-sheet b { font-size:14px; }
      .lp-sheet dl { display:grid; grid-template-columns:1fr auto; gap:12px 8px; margin:18px 0 0; font-size:14px; }
      .lp-sheet dd { margin:0; font-weight:700; }
      .lp-folder { position:absolute; left:0; right:0; bottom:0; height:130px; background:#f8fbff; border-radius:24px 24px 0 0; box-shadow:0 -8px 24px rgba(21,56,110,.1); display:flex; align-items:center; justify-content:center; font-weight:700; color:#1570d6; }
      .lp-folder::before { content:''; position:absolute; left:28px; bottom:100%; width:140px; height:22px; background:#f8fbff; border-radius:14px 14px 0 0; }
      .lp-wrap { max-width:1180px; padding-bottom:64px; }
      .lp-nav { position:fixed; z-index:20; top:12px; left:12px; right:12px; border-radius:999px; color:#fff; transition:background .25s; }
      .lp-nav.solid { background:#fff; color:#111827; box-shadow:0 4px 20px rgba(21,56,110,.1); }
      .lp-nav.solid .lp-brand { filter:none; }
      .lp .lp-nav.solid .lp-btn-white { background:#080808; color:#fff; }
      .lp-hero { padding-top:76px; }
      .lp-section { padding-top:88px; scroll-margin-top:60px; }
      .lp h2 { font-size:clamp(30px,4.4vw,56px); line-height:1.1; letter-spacing:-0.035em; font-weight:700; text-align:center; margin:0 0 32px; color:#111; }
      .lp-pair { display:grid; grid-template-columns:1fr 1fr; gap:32px; }
      .lp-card { background:#f3f6f4; border-radius:40px; padding:40px; display:flex; flex-direction:column; align-items:flex-start; min-width:0; }
      .lp-chip, .lp .lp-more { display:inline-flex; align-items:center; gap:8px; background:#fff; border-radius:999px; padding:11px 18px; font-weight:700; font-size:15px; }
      .lp-chip svg { color:#1570d6; }
      .lp h3 { font-size:clamp(22px,2.5vw,33px); line-height:1.2; letter-spacing:-0.025em; font-weight:600; margin:28px 0 0; color:#111; }
      .lp-demo { align-self:stretch; flex:1; min-height:280px; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:24px; padding:28px 0; }
      .lp-row, .lp-files { display:flex; gap:12px; flex-wrap:wrap; justify-content:center; }
      .lp-row span, .lp-files span { background:#fff; border-radius:16px; padding:14px 16px; font-size:14px; color:#5b6472; display:flex; flex-direction:column; gap:4px; }
      .lp-row b { color:#111; }
      .lp-files span { align-items:center; transform:rotate(-5deg); color:#1570d6; box-shadow:0 8px 20px rgba(21,56,110,.08); }
      .lp-files span + span { transform:rotate(6deg); }
      .lp-pop { background:#fff; border-radius:22px; padding:20px; width:100%; max-width:400px; box-shadow:0 12px 30px rgba(21,56,110,.1); }
      .lp-pop p { margin:0 0 8px; font-size:15px; color:#333; }
      .lp-pop mark { background:#cfe4fb; border-radius:6px; padding:2px 6px; }
      .lp-answer { background:#e7f2fe; border-radius:14px; padding:12px 14px; font-size:14px; margin-top:12px; color:#111827; }
      .lp-warn { background:#fdf0e3; color:#7a3e0a; }
      .lp-tabs { display:flex; width:max-content; margin:0 auto 32px; background:#f3f6f4; border-radius:999px; padding:6px; }
      .lp-tabs button { display:inline-flex; align-items:center; gap:8px; border:0; background:none; border-radius:999px; padding:13px 22px; font:inherit; font-weight:700; color:#5b6472; cursor:pointer; }
      .lp-tabs button[aria-pressed="true"] { background:#fff; color:#111; }
      .lp-screen { max-width:900px; min-height:380px; margin:0 auto; background:#14261f; border-radius:32px; padding:32px 20px; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:16px; }
      .lp-step { width:100%; max-width:520px; display:flex; align-items:center; gap:14px; background:#fff; color:#111; border-radius:18px; padding:18px; font-size:16px; font-weight:600; opacity:.28; transition:opacity .4s; }
      .lp-step.on { opacity:1; }
      .lp-step span { flex:none; width:30px; height:30px; border-radius:50%; background:#cfe4fb; display:flex; align-items:center; justify-content:center; font-size:14px; }
      @media (max-width:720px) { .lp-pair { grid-template-columns:1fr; gap:20px; } .lp-card { padding:26px 20px; border-radius:30px; } .lp-section { padding-top:60px; } .lp-nav { left:16px; right:16px; top:16px; } .lp-mid { display:none; } .lp-nav { display:flex; justify-content:space-between; padding-left:14px; font-size:14px; } .lp-auth { gap:12px; } .lp-brand { transform:scale(.78); transform-origin:left center; margin-right:-34px; } .lp .lp-btn-white { padding:9px 14px; font-size:14px; } .lp .lp-hero h1 { margin-top:40px; } .lp-sheet { padding:28px 12px; } .lp-sheet-before { left:3%; } .lp-sheet-after { right:3%; } }

      /* type, shape and elevation scale */
      .lp { color:#070709; letter-spacing:-0.01em; }
      .lp, .lp h1, .lp h2, .lp h3, .lp p, .lp a, .lp button { font-family:'Open Runde', var(--font-sans); }
      .lp .lp-hero h1 { font-size:clamp(44px,6vw,80px); line-height:.95; font-weight:600; letter-spacing:-0.04em; }
      .lp .lp-hero p, .lp .lp-hero p strong { color:rgba(255,255,255,.95); }
      .lp .lp-hero p { font-size:18px; line-height:1.49; max-width:600px; margin:28px auto; padding:0 16px; }
      .lp .lp-btn { font-weight:500; padding:14px 24px; box-shadow:0 1px 2px rgba(36,36,40,.1), 0 3px 3px rgba(36,36,40,.09), 0 6px 4px rgba(36,36,40,.05), 0 11px 4px rgba(36,36,40,.01); }
      .lp-mid a, .lp-auth a { font-size:14px; font-weight:500; }
      .lp .lp-auth a:first-child { border:1px solid currentColor; border-radius:100px; padding:9px 18px; }
      .lp h2 { font-size:clamp(30px,4vw,44px); font-weight:600; line-height:1.1; letter-spacing:-0.04em; color:#070709; }
      .lp h3 { font-size:clamp(22px,2.2vw,28px); font-weight:600; line-height:1.2; letter-spacing:-0.04em; color:#070709; }
      .lp-wrap { max-width:1200px; }
      .lp-section { padding-top:96px; }
      .lp-card { background:#f5f5f5; border-radius:32px; padding:44px; }
      .lp-chip, .lp .lp-more { font-weight:500; font-size:14px; }
      .lp-row span, .lp-files span, .lp-pop { border-radius:18px; box-shadow:0 17px 37px rgba(16,55,132,.03), 0 67px 67px rgba(16,55,132,.03), 0 150px 90px rgba(16,55,132,.02); }
      .lp-row span { border:1px dashed #bebecc; }
      .lp-pop p, .lp-row span { color:#60606c; }
      .lp-tabs { background:#f5f5f5; }
      .lp-screen { background:#070709; }
      .lp .lp-hero .lp-sheet p.lp-hand { font-family:'Caveat', cursive; font-size:21px; line-height:1.35; margin:6px 0 0; color:#60606c; letter-spacing:0; max-width:none; margin:6px 0 0; padding:0; }
      @media (max-width:720px) {
        .lp-card { padding:28px 20px; }
        .lp-section { padding-top:72px; }
        .lp h2 { font-size:28px; }
        .lp .lp-auth a:first-child { padding:8px 12px; }
        .lp .lp-hero .lp-sheet p.lp-hand { font-size:17px; padding:0; }
      }

      .lp-center { text-align:center; }
      .lp .lp-lead { max-width:520px; margin:-12px auto 32px; font-size:18px; line-height:1.5; color:#60606c; }
      .lp-lead strong { color:#070709; }
      .lp-terms { display:flex; justify-content:center; align-items:flex-start; flex-wrap:wrap; gap:16px; padding:16px 0; text-align:left; }
      .lp-terms article { width:280px; background:#fff; border-radius:18px; padding:22px; box-shadow:0 12px 36px rgba(21,56,110,.12); transform:rotate(-3deg); display:flex; flex-direction:column; gap:6px; }
      .lp-terms article:nth-child(2) { transform:translateY(24px) rotate(2deg); }
      .lp-terms article:nth-child(3) { transform:rotate(4deg); }
      .lp-terms span { font-size:14px; line-height:1.5; color:#60606c; }
      .lp-three { display:grid; grid-template-columns:repeat(3,1fr); gap:24px; }
      .lp-tile { background:#fafafa; border:1px solid #f0f0f0; border-radius:32px; padding:32px; }
      .lp-tile > span { display:inline-flex; padding:14px; background:#fff; border-radius:50%; color:#1570d6; box-shadow:0 1px 3px rgba(21,56,110,.08); }
      .lp h4 { font-family:'Open Runde', var(--font-sans); font-size:19px; margin:28px 0 10px; color:#070709; }
      .lp-tile p { margin:0; line-height:1.5; color:#60606c; }
      .lp-steps { display:flex; gap:20px; align-items:stretch; }
      .lp-steps button { flex:1; min-height:300px; display:flex; flex-direction:column; align-items:flex-start; justify-content:flex-start; gap:14px; text-align:left; border:1px solid #eee; border-radius:32px; background:#fff; color:#070709; padding:28px; cursor:pointer; transition:flex .35s; }
      .lp-steps button[aria-pressed="true"] { flex:1.6; background:linear-gradient(180deg,#3f78c4,#9cc4ee); color:#fff; border-color:transparent; }
      .lp-steps em { font-style:normal; font-weight:700; width:48px; height:48px; border-radius:50%; background:#fff; color:#070709; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 8px rgba(21,56,110,.12); }
      .lp-steps b { font-size:24px; line-height:1.2; font-weight:600; }
      .lp-steps span { font-size:15px; line-height:1.5; opacity:.85; }
      .lp-next { display:flex; margin:20px 0 0 auto; border:0; border-radius:50%; padding:14px; background:#070709; color:#fff; cursor:pointer; }
      .lp-devices { display:flex; justify-content:center; align-items:flex-end; gap:32px; margin-top:56px; text-align:left; }
      .lp-device { background:#fff; border:6px solid #111827; border-radius:28px; padding:18px; box-shadow:0 16px 40px rgba(21,56,110,.12); }
      .lp-device i { display:block; height:9px; border-radius:9px; background:#e7f2fe; margin-top:16px; }
      .lp-phone { width:160px; height:300px; }
      .lp-laptop { width:440px; height:280px; border-radius:18px; }
      .lp-tablet { width:220px; height:290px; }
      .ms-foot-wrap { width:100%; max-width:none; margin:72px auto 0; padding:38px clamp(20px, 4vw, 64px) 0; position:relative; overflow-x:clip; overflow-y:visible; box-sizing:border-box; }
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
        .lp-three { grid-template-columns:1fr; }
        .lp-steps { flex-direction:column; }
        .lp-steps button { min-height:0; }
        .lp-laptop, .lp-tablet { display:none; }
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
      .lp-rings { position:relative; display:flex; flex-direction:column; align-items:center; gap:28px; text-align:center; margin-top:260px; padding:0 16px 72px; border-radius:40px; background:#fafafa repeating-radial-gradient(circle at 50% 62px, transparent 0 109px, #eaeaea 110px 111px); overflow:visible; }
      .lp-rings h2 { margin:0; }
      .lp-steth { width:360px; max-width:92%; height:auto; display:block; margin:-247px auto -36px; transform:translateX(26%); mix-blend-mode:multiply; pointer-events:none; user-select:none; }
      .lp-lock-wrap { position:relative; display:block; width:240px; max-width:72%; margin:48px auto 0; }
      .lp-lock { display:block; width:100%; height:auto; object-fit:contain; mix-blend-mode:multiply; pointer-events:none; user-select:none; }
      .lp-india-badge { position:absolute; left:46.4%; top:35.8%; width:31.6%; aspect-ratio:1/1; padding:3%; box-sizing:border-box; background:#ffffff; border:1px solid rgba(34,34,34,0.16); border-radius:22%; box-shadow:0 7px 14px rgba(22,106,196,0.16), 0 1px 3px rgba(22,106,196,0.08); transform:translate(-66%, -44%) rotate(-7.3deg); display:flex; align-items:center; justify-content:center; pointer-events:none; user-select:none; }
      @media (max-width:720px) {
        .lp-rings { margin-top:210px; padding:0 16px 56px; border-radius:32px; background:#fafafa repeating-radial-gradient(circle at 50% 52px, transparent 0 84px, #eaeaea 85px 86px); }
        .lp-steth { width:280px; max-width:85%; margin:-192px auto -24px; transform:translateX(22%); }
        .lp-lock-wrap { width:210px; max-width:68%; margin:36px auto 0; }
      }
      .lp-left { text-align:left; }
      .lp .lp-note { font-size:14px; color:#60606c; margin:20px 0 0; }
    `}</style>
  </div>
  );
};
