import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Printer, Mail, Github, Linkedin, Phone } from 'lucide-react';
import { Logo } from '../components/Logo';

export const ResumePage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="rs-page">
      <header className="rs-nav rs-no-print">
        <div className="rs-nav-inner">
          <Link to="/" className="rs-brand" aria-label="MediSage home">
            <Logo />
          </Link>
          <div className="rs-nav-actions">
            <Link to="/#developer" className="rs-btn-light">
              <ArrowLeft size={15} />
              <span>Back</span>
            </Link>
            <button type="button" onClick={() => window.print()} className="rs-btn-dark">
              <Printer size={15} />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </header>

      <main className="rs-sheet">
        <div className="rs-header">
          <h1>Yash Singhal</h1>
          <p className="rs-sub">
            Full-Stack MERN Developer &amp; DevOps Enthusiast &nbsp;|&nbsp; B.Tech CS (Expected 2028) &nbsp;|&nbsp; Delhi NCR, India
          </p>
          <div className="rs-contacts">
            <a href="mailto:singhalyash307@gmail.com"><Mail size={13} /> singhalyash307@gmail.com</a>
            <a href="tel:+919548424613"><Phone size={13} /> +91-9548424613</a>
            <a href="https://github.com/yashsinghal1234" target="_blank" rel="noreferrer"><Github size={13} /> GitHub</a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer"><Linkedin size={13} /> LinkedIn</a>
          </div>
        </div>

        <section className="rs-sec">
          <h2>Technical Skills</h2>
          <div className="rs-skills-grid">
            <div><strong>Languages:</strong> JavaScript, TypeScript, Java, Python, SQL, C++</div>
            <div><strong>DevOps:</strong> Docker, Docker Compose, Kubernetes, GitHub Actions (CI/CD), Linux</div>
            <div><strong>Backend:</strong> Node.js, Express.js, FastAPI, REST APIs, WebSockets, JWT Auth</div>
            <div><strong>Databases:</strong> MongoDB, PostgreSQL, Prisma, Mongoose, Redis</div>
            <div><strong>Frontend:</strong> React 19, Next.js, Vite, Tailwind CSS</div>
            <div><strong>Cloud &amp; Deploy:</strong> AWS, Vercel, Render, Oracle Cloud</div>
            <div className="rs-span-2"><strong>AI/ML:</strong> LLM Apps, RAG, LangChain, LangGraph, OpenAI API, Groq, TensorFlow, Scikit-learn</div>
            <div className="rs-span-2"><strong>Tools &amp; Core:</strong> Git, GitHub, Postman, VS Code, OOP, DBMS, DSA, Operating Systems</div>
          </div>
        </section>

        <section className="rs-sec">
          <h2>Experience</h2>
          <div className="rs-item">
            <div className="rs-row">
              <strong>Web Lead, Kinesis Technical Society (KTS), KIET Group of Institutions</strong>
              <span>Sep 2024 – Present</span>
            </div>
            <p>
              Promoted to Web Lead, leading the core team developing the official KTS website.
              Organized Unboxed AI, Pixel to Code bootcamps with industry founders as speakers,
              and the national-level Dataverse hackathon.
            </p>
          </div>
          <div className="rs-item">
            <div className="rs-row">
              <strong>Generative AI Virtual Intern, Google Cloud GenAI Program (SmartBridge &amp; SmartInternz)</strong>
              <span>Nov 2025 – Jan 2026</span>
            </div>
            <p>
              Worked on developing LLM-powered applications using Google Cloud services,
              integrating AI capabilities through REST APIs and gaining hands-on experience with
              cloud deployment and application development.
            </p>
          </div>
          <div className="rs-item">
            <div className="rs-row">
              <strong>Front-End Web Development Intern, Edunnet Foundation (IBM SkillsBuild)</strong>
              <span>Aug – Oct 2025</span>
            </div>
            <p>
              Built responsive React interfaces with reusable components, improved code
              maintainability, and collaborated on development using Git and GitHub.
            </p>
          </div>
        </section>

        <section className="rs-sec">
          <h2>Projects</h2>
          <div className="rs-item">
            <div className="rs-row">
              <strong>PhishShield-X — Multimodal AI Phishing Detection</strong>
              <span>Present</span>
            </div>
            <ul>
              <li>Engineered a multimodal cybersecurity platform detecting zero-day phishing across URLs, QR codes, spoofed emails (.EML/.MSG), and malicious PDF documents.</li>
              <li>Integrated M3 Multimodal Fusion, Random Forest (34 features), and Evidential Deep Learning (Quish-EDL) with live OSINT and document forensics, achieving <strong>94.41% QR detection accuracy</strong> and <strong>0.0236 ECE</strong>.</li>
            </ul>
          </div>
          <div className="rs-item">
            <div className="rs-row">
              <strong>Aptix — High-Concurrency Assessment &amp; Live Proctoring Platform</strong>
              <span>Sep – Oct 2026</span>
            </div>
            <ul>
              <li>Engineered and deployed by KTS, KIET, transforming online examinations with live proctoring, automated evaluation, and reliable exam-state recovery.</li>
              <li>Built a scalable Next.js, PostgreSQL, Prisma, and Upstash Redis backend with server-authoritative timers, anti-cheat mechanisms, and bulk SQL operations supporting <strong>1,000+ concurrent candidates</strong> at <strong>sub-800ms p95 latency</strong>.</li>
            </ul>
          </div>
          <div className="rs-item">
            <div className="rs-row">
              <strong>Sanrachna — AI-Powered Construction Intelligence Platform</strong>
              <span>Present</span>
            </div>
            <ul>
              <li>Built an AI-powered construction platform with role-based workflows, a Groq + RAG Copilot, ML-based cost estimation, real-time analytics, PDF reporting, and SOS emergency alerts.</li>
            </ul>
          </div>
          <div className="rs-item">
            <div className="rs-row">
              <strong>MediSage — Clinical Document Intelligence &amp; Health Vault</strong>
              <span>Aug 2025 – Sep 2026</span>
            </div>
            <ul>
              <li>Built an AI-powered health vault with clinical document OCR, pixel-level data provenance, drug interaction and allergy checks, longitudinal health insights, and <strong>HL7 FHIR R4</strong> interoperability.</li>
            </ul>
          </div>
        </section>

        <section className="rs-sec">
          <h2>Education</h2>
          <div className="rs-row"><strong>KIET Group of Institutions, Ghaziabad — B.Tech, Computer Science</strong><span>2024 – 2028 | CGPA: 8.48/10</span></div>
          <div className="rs-row"><strong>Shivalik Group of Institutions, Agra — Sr. Secondary, PCM (CBSE)</strong><span>2023 | 88.4%</span></div>
          <div className="rs-row"><strong>Shivalik Group of Institutions, Agra — Secondary (CBSE)</strong><span>2021 | 93%</span></div>
        </section>

        <section className="rs-sec">
          <h2>Achievements &amp; Extracurricular</h2>
          <ul>
            <li><strong>Industry Certification Distinction Award</strong> — Felicitated by CSE &amp; CSE-DS Dept., KIET University (2026) for outstanding industry certification achievement in 2025–26.</li>
            <li><strong>Competitive Programming &amp; Open Source</strong> — Solved <strong>576+ DSA</strong> problems across LeetCode (Rating: 1468) and CodeChef (3-Star, 1604); contributed to <strong>GSSoC 2026</strong> and <strong>Nexus Spring of Code 2026</strong>.</li>
          </ul>
        </section>

        <section className="rs-sec">
          <h2>Certifications</h2>
          <ul>
            <li>Docker Training Course for the Absolute Beginner — KodeKloud (May 2026)</li>
            <li>MongoDB Node.js Developer Path — MongoDB (Feb 2026)</li>
            <li>AWS Cloud Practitioner Essentials — Amazon Web Services (Jan 2026)</li>
            <li>Introduction to Linux (LFW111) — The Linux Foundation (Nov 2025)</li>
            <li>Frontend Developer (React) — HackerRank (Nov 2025)</li>
          </ul>
        </section>
      </main>

      <style>{`
        .rs-page { min-height: 100vh; background: #f4f6fa; color: #111827; font-family: 'Open Runde', var(--font-sans); padding-bottom: 56px; }
        .rs-nav { position: sticky; top: 0; z-index: 20; background: rgba(255,255,255,0.94); backdrop-filter: blur(10px); border-bottom: 1px solid #e5e7eb; }
        .rs-nav-inner { max-width: 900px; margin: 0 auto; padding: 12px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .rs-brand { display: inline-flex; text-decoration: none; }
        .rs-nav-actions { display: flex; align-items: center; gap: 8px; }
        .rs-btn-light, .rs-btn-dark { display: inline-flex; align-items: center; gap: 6px; font-family: inherit; font-size: 13.5px; font-weight: 600; padding: 8px 16px; border-radius: 999px; cursor: pointer; text-decoration: none; border: none; }
        .rs-btn-light { background: #ffffff; color: #111827; border: 1px solid #d1d5db; }
        .rs-btn-dark { background: #070709; color: #ffffff; }
        .rs-sheet { max-width: 860px; margin: 28px auto 0; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 20px; padding: 42px 46px; box-shadow: 0 14px 40px rgba(15, 23, 42, 0.06); box-sizing: border-box; }
        .rs-header { text-align: center; border-bottom: 2px solid #1555c2; padding-bottom: 16px; margin-bottom: 20px; }
        .rs-header h1 { font-family: 'Open Runde', var(--font-sans); font-size: 32px; font-weight: 800; color: #070709; margin: 0 0 6px; letter-spacing: -0.03em; }
        .rs-sub { font-family: 'Open Runde', var(--font-sans); font-size: 13.5px; color: #4b5563; margin: 0 0 10px; }
        .rs-contacts { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; font-size: 12.5px; }
        .rs-contacts a { display: inline-flex; align-items: center; gap: 4px; color: #1555c2; text-decoration: none; font-weight: 600; }
        .rs-sec { margin-bottom: 18px; }
        .rs-sec h2 { font-family: 'Open Runde', var(--font-sans); font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #1555c2; border-bottom: 1px solid #dbeafe; padding-bottom: 4px; margin: 0 0 10px; }
        .rs-skills-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 18px; font-size: 13px; line-height: 1.45; color: #374151; }
        .rs-span-2 { grid-column: 1 / -1; }
        .rs-item { margin-bottom: 12px; }
        .rs-row { display: flex; justify-content: space-between; gap: 12px; font-size: 13.5px; color: #111827; margin-bottom: 3px; flex-wrap: wrap; }
        .rs-row span { font-size: 12.5px; color: #6b7280; font-weight: 600; white-space: nowrap; }
        .rs-item p { font-family: 'Open Runde', var(--font-sans); font-size: 13px; line-height: 1.5; color: #4b5563; margin: 0; }
        .rs-sec ul { margin: 3px 0 0; padding-left: 18px; font-size: 13px; line-height: 1.5; color: #374151; }
        .rs-sec li { margin-bottom: 3px; }
        @media (max-width: 680px) {
          .rs-sheet { margin: 14px 10px 0; padding: 24px 18px; border-radius: 16px; }
          .rs-skills-grid { grid-template-columns: 1fr; }
        }
        @media print {
          .rs-no-print { display: none !important; }
          .rs-page { background: #ffffff; padding: 0; }
          .rs-sheet { margin: 0; border: none; box-shadow: none; padding: 14px 18px; border-radius: 0; max-width: none; }
        }
      `}</style>
    </div>
  );
};

export default ResumePage;
