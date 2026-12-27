import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, FileText, Lock } from 'lucide-react';
import { Logo } from '../components/Logo';
import { HomeFooter } from '../components/HomeMore';

const LegalShell = ({ eyebrow, title, updated, icon: Icon, children }) => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const tabs = [
    { to: '/privacy', label: 'Privacy Policy' },
    { to: '/terms', label: 'Terms & Conditions' },
    { to: '/security', label: 'Security' },
  ];

  return (
    <div className="lg-page">
      <header className="lg-nav">
        <div className="lg-nav-inner">
          <Link to="/" className="lg-brand" aria-label="MediSage home">
            <Logo />
          </Link>
          <nav className="lg-tabs" aria-label="Legal sections">
            {tabs.map((t) => (
              <Link
                key={t.to}
                to={t.to}
                className={pathname === t.to ? 'active' : ''}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          <Link to="/" className="lg-back">
            <ArrowLeft size={15} />
            <span>Home</span>
          </Link>
        </div>
      </header>

      <main className="lg-main">
        <div className="lg-hero">
          <div className="lg-badge">
            <Icon size={15} />
            <span>{eyebrow}</span>
          </div>
          <h1>{title}</h1>
          <p className="lg-updated">Last updated: {updated}</p>
        </div>

        <article className="lg-card">{children}</article>
      </main>

      <HomeFooter />

      <style>{`
        .lg-page {
          min-height: 100vh;
          background: #ffffff;
          color: #070709;
          font-family: 'Open Runde', var(--font-sans);
        }
        .lg-nav {
          position: sticky;
          top: 0;
          z-index: 30;
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid #eef0f4;
        }
        .lg-nav-inner {
          max-width: 1120px;
          margin: 0 auto;
          padding: 12px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .lg-brand { display: inline-flex; text-decoration: none; flex-shrink: 0; }
        .lg-tabs { display: flex; align-items: center; gap: 6px; background: #f4f6fa; padding: 4px; border-radius: 999px; }
        .lg-tabs a { text-decoration: none; font-size: 13.5px; font-weight: 600; color: #5b6472; padding: 7px 14px; border-radius: 999px; white-space: nowrap; }
        .lg-tabs a.active { background: #ffffff; color: #070709; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08); }
        .lg-back { display: inline-flex; align-items: center; gap: 6px; text-decoration: none; background: #070709; color: #ffffff; font-size: 13.5px; font-weight: 600; padding: 9px 16px; border-radius: 999px; flex-shrink: 0; }
        .lg-main { max-width: 820px; margin: 0 auto; padding: 48px 24px 24px; }
        .lg-hero { text-align: center; margin-bottom: 32px; }
        .lg-badge { display: inline-flex; align-items: center; gap: 7px; background: #e7f2fe; color: #1555c2; font-size: 12.5px; font-weight: 700; padding: 6px 14px; border-radius: 999px; margin-bottom: 14px; }
        .lg-hero h1 { font-family: 'Open Runde', var(--font-sans); font-size: clamp(32px, 5vw, 48px); font-weight: 700; letter-spacing: -0.04em; line-height: 1.08; color: #070709; margin: 0 0 8px; }
        .lg-updated { font-family: 'Open Runde', var(--font-sans); font-size: 13.5px; color: #6b7280; margin: 0; }
        .lg-card { background: #f8fafd; border: 1px solid #e6ecf5; border-radius: 28px; padding: 36px 40px; }
        .lg-card h2 { font-family: 'Open Runde', var(--font-sans); font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: #070709; margin: 28px 0 8px; }
        .lg-card h2:first-child { margin-top: 0; }
        .lg-card p, .lg-card li { font-family: 'Open Runde', var(--font-sans); font-size: 15px; line-height: 1.65; color: #4b5563; }
        .lg-card p { margin: 0 0 12px; }
        .lg-card ul { margin: 0 0 14px; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; }
        .lg-card a { color: #1555c2; font-weight: 600; text-decoration: none; }
        .lg-card a:hover { text-decoration: underline; }
        .lg-callout { background: #e7f2fe; border-radius: 16px; padding: 14px 18px; margin: 18px 0; font-size: 14px; color: #133978; line-height: 1.55; }
        @media (max-width: 720px) {
          .lg-nav-inner { flex-wrap: wrap; padding: 12px 16px; }
          .lg-tabs { order: 3; width: 100%; justify-content: center; overflow-x: auto; }
          .lg-tabs a { font-size: 12.5px; padding: 6px 11px; }
          .lg-main { padding: 32px 16px 16px; }
          .lg-card { padding: 24px 20px; border-radius: 22px; }
        }
      `}</style>
    </div>
  );
};

export const PrivacyPolicy = () => (
  <LegalShell
    eyebrow="DPDP Aligned Privacy"
    title="Privacy Policy"
    updated="December 27, 2026"
    icon={Lock}
  >
    <p>
      MediSage is built to help you organize, understand, and carry your personal medical
      records privately. This policy explains what data we collect, how we protect it, and
      the control you keep over it.
    </p>

    <h2>1. Information You Provide</h2>
    <ul>
      <li><strong>Account details:</strong> Name, email address, and authentication credentials (hashed password, Google OAuth identifier, or WebAuthn passkey public key).</li>
      <li><strong>Health profile:</strong> Optional blood group, allergies, chronic conditions, and emergency (ICE) contact details used for your profile and emergency pass.</li>
      <li><strong>Uploaded documents:</strong> Prescriptions, lab reports, imaging files, and discharge summaries stored in your vault, including any extracted text used for search and AI queries.</li>
      <li><strong>Family profiles:</strong> Separate records you choose to create and manage for dependents.</li>
    </ul>

    <h2>2. How We Use Your Data</h2>
    <ul>
      <li>To store, organize, preview, and export your records (including HL7 FHIR R4 bundles).</li>
      <li>To power document search, timeline views, biomarker tracking, and emergency ICE cards.</li>
      <li>To answer your questions when you explicitly use <strong>Ask AI</strong> features.</li>
    </ul>

    <div className="lg-callout">
      <strong>AI Processing Notice:</strong> When you ask a question in Ask AI, relevant text
      from your selected or uploaded records is sent to our configured AI provider (Google
      Gemini) solely to generate your response. We do not sell your health data or use it
      for advertising.
    </div>

    <h2>3. Storage &amp; Security</h2>
    <p>
      Uploaded binary files are encrypted at rest with <strong>AES-256-GCM</strong> in
      MongoDB GridFS. Passwords are hashed with <strong>bcrypt</strong>, sessions use
      <strong>HTTP-only cookies</strong>, and traffic is protected in transit over HTTPS/TLS.
      See our <Link to="/security">Security page</Link> for more details.
    </p>

    <h2>4. Your Rights (India DPDP Act)</h2>
    <p>
      In line with the Digital Personal Data Protection (DPDP) Act principles, you may
      access, update, export, or delete your documents and account information at any time
      from inside the app or by contacting us.
    </p>

    <h2>5. Contact</h2>
    <p>
      Questions, deletion requests, or privacy concerns? Email{' '}
      <a href="mailto:singhalyash307@gmail.com">singhalyash307@gmail.com</a>.
    </p>
  </LegalShell>
);

export const TermsPage = () => (
  <LegalShell
    eyebrow="Service Terms"
    title="Terms & Conditions"
    updated="December 27, 2026"
    icon={FileText}
  >
    <p>
      By creating an account or using MediSage, you agree to these terms. Please read them
      carefully before uploading any documents.
    </p>

    <div className="lg-callout">
      <strong>Not Medical Advice:</strong> MediSage is a personal document organization and
      informational tool. It is <strong>not</strong> a medical device, doctor, or emergency
      service. Always consult a qualified healthcare professional before making medical
      decisions. In an emergency, call local emergency services immediately.
    </div>

    <h2>1. AI Outputs &amp; Accuracy</h2>
    <p>
      AI summaries, extracted values, and drug/allergy flags can contain mistakes or
      omissions. Always verify every extracted value against the original uploaded document
      and with your doctor or pharmacist.
    </p>

    <h2>2. Your Account &amp; Responsibilities</h2>
    <ul>
      <li>You must provide accurate account information and keep your login credentials or passkeys secure.</li>
      <li>You are responsible for ensuring you have consent before uploading records for dependents or family members.</li>
      <li>Do not upload illegal content, malware, or attempt to disrupt or probe the platform.</li>
    </ul>

    <h2>3. Ownership of Your Data</h2>
    <p>
      You retain full ownership of the documents and personal health records you upload to
      MediSage. You grant us only the limited permission needed to store, encrypt, display,
      and process them on your behalf to provide the service.
    </p>

    <h2>4. Intellectual Property</h2>
    <p>
      MediSage&apos;s interface, code, brand assets, and original design are developed and
      maintained by sole developer and founder <strong>Yash Singhal</strong>.
    </p>

    <h2>5. Service Availability &amp; Liability</h2>
    <p>
      MediSage is provided &ldquo;as is&rdquo; without warranties of uninterrupted
      availability or clinical completeness. Keep your own backup copies of critical medical
      records.
    </p>

    <h2>6. Governing Law &amp; Contact</h2>
    <p>
      These terms are governed by the laws of India. For questions, contact{' '}
      <a href="mailto:singhalyash307@gmail.com">singhalyash307@gmail.com</a>.
    </p>
  </LegalShell>
);

export const SecurityPage = () => (
  <LegalShell
    eyebrow="Protection Architecture"
    title="Security"
    updated="December 27, 2026"
    icon={ShieldCheck}
  >
    <p>
      Health documents are deeply personal. Security is built into MediSage from the ground
      up so only you control who sees your vault.
    </p>

    <h2>1. Encryption Everywhere</h2>
    <ul>
      <li><strong>At rest:</strong> Uploaded PDFs and images are encrypted with <strong>AES-256-GCM</strong> before being persisted to MongoDB GridFS.</li>
      <li><strong>In transit:</strong> All requests between your browser, API server, and database travel over encrypted TLS/HTTPS connections.</li>
    </ul>

    <h2>2. Authentication &amp; Sessions</h2>
    <ul>
      <li><strong>Passkeys (WebAuthn):</strong> Sign in securely with Face ID, Touch ID, or device fingerprint.</li>
      <li><strong>Password hashing:</strong> Passwords are stored as salted <strong>bcrypt</strong> hashes — never as plain text.</li>
      <li><strong>HTTP-only cookies:</strong> Session tokens cannot be read by client-side page scripts, helping defend against XSS.</li>
    </ul>

    <h2>3. Access Control &amp; Auditability</h2>
    <p>
      Every document operation is scoped strictly to your authenticated user (or selected
      dependent profile). Security-sensitive actions are recorded in an integrity-checked
      audit chain viewable in the Admin Console.
    </p>

    <h2>4. Responsible Disclosure</h2>
    <p>
      If you discover a potential security issue, please email{' '}
      <a href="mailto:singhalyash307@gmail.com">singhalyash307@gmail.com</a> directly before
      public disclosure so we can investigate and patch it promptly.
    </p>
  </LegalShell>
);
