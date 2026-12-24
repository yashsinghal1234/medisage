/**
 * AI & Clinical Intelligence Router — /api/ai
 * -------------------------------------------------------------
 * POST /api/ai/analyze-history       — longitudinal synthesis (auth)
 * POST /api/ai/recommend-insurance   — insurance matching (auth)
 * POST /api/ai/chat                  — conversational companion (auth)
 *
 * All routes are now JWT-protected and hydrate REAL patient context
 * (profile + documents). Previously req.userId was never set, so every
 * response silently used hardcoded demo data.
 *
 * OpenAI integration calls the Chat Completions REST API directly via
 * the existing axios dependency (no heavy langchain runtime required);
 * a rule-based botanical fallback engine keeps the product usable
 * without an API key.
 */

const express = require('express');
const axios = require('axios');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { body } = require('express-validator');
const { aiLimiter } = require('../middleware/security');
const config = require('../config/env');
const auditTrail = require('../services/auditTrail');
const fileVault = require('../services/fileVault');
const { PDFParse } = require('pdf-parse');

const router = express.Router();
const mongoReady = () => mongoose.connection.readyState === 1;

const auditRecord = (params) => {
  auditTrail.record(params).catch(() => {});
};

const hasGemini = () =>
  Boolean(config.GEMINI_API_KEY) &&
  /^your_/.test(config.GEMINI_API_KEY) === false;

const hasHuggingFace = () =>
  Boolean(config.HF_TOKEN) &&
  /^your_/.test(config.HF_TOKEN) === false &&
  config.HF_TOKEN.startsWith('hf_');

/** Google Gemini REST API — fast primary model with automatic fallback. */
async function geminiChat(messages, temperature = 0.5, model = config.GEMINI_MODEL) {
  const systemMsg = messages.find((m) => m.role === 'system')?.content || '';
  const rawTurns = messages
    .filter((m) => m.role !== 'system' && String(m.content || '').trim())
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      text: String(m.content || '').trim(),
    }));

  // Gemini requires strictly alternating turns starting with 'user'
  const contents = [];
  for (const turn of rawTurns) {
    if (contents.length === 0 && turn.role !== 'user') continue;
    const prev = contents[contents.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts[0].text += '\n\n' + turn.text;
    } else {
      contents.push({ role: turn.role, parts: [{ text: turn.text }] });
    }
  }
  if (contents.length === 0) return '';

  const modelsToTry = [model, 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite']
    .filter((v, i, a) => v && a.indexOf(v) === i);

  for (const m of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(config.GEMINI_API_KEY)}`;
      const res = await axios.post(
        url,
        {
          ...(systemMsg ? { systemInstruction: { parts: [{ text: systemMsg }] } } : {}),
          contents,
          generationConfig: { temperature, maxOutputTokens: 1000 },
        },
        { timeout: 18000 }
      );
      const text = res.data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
      if (text.trim()) return text;
    } catch (err) {
      console.warn(`[GEMINI ${m}] failed:`, err.response?.status, err.response?.data?.error?.message || err.message);
    }
  }
  return '';
}

/** Hugging Face Inference Providers (OpenAI-compatible router). */
async function huggingFaceChat(messages, temperature = 0.7, model = config.HF_MODEL) {
  const res = await axios.post(
    'https://router.huggingface.co/v1/chat/completions',
    { model, messages, temperature, max_tokens: 900 },
    {
      headers: { Authorization: `Bearer ${config.HF_TOKEN}`, 'Content-Type': 'application/json' },
      timeout: 45000,
    }
  );
  return res.data.choices?.[0]?.message?.content || '';
}

async function llmChat(messages, temperature = 0.5) {
  const providers = [
    hasGemini() ? () => geminiChat(messages, temperature).then((c) => ({ content: c, source: 'gemini' })) : null,
    hasHuggingFace() ? () => huggingFaceChat(messages, temperature).then((c) => ({ content: c, source: 'huggingface' })) : null,
  ].filter(Boolean);

  for (const run of providers) {
    try {
      const res = await run();
      if (res?.content?.trim()) return res;
    } catch (err) {
      console.warn('[AI PROVIDER] fallback:', err.message);
    }
  }
  return null;
}

const STOP_WORDS = new Set([
  'the', 'is', 'in', 'at', 'of', 'on', 'and', 'or', 'to', 'a', 'an', 'for', 'with',
  'my', 'me', 'i', 'you', 'your', 'this', 'that', 'it', 'what', 'how', 'why', 'who',
  'when', 'where', 'can', 'could', 'would', 'should', 'tell', 'about', 'from', 'are',
  'was', 'were', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'please', 'explain',
  'give', 'read', 'doc', 'docs', 'document', 'pdf', 'file',
]);

/** Lazily read & cache real text from stored encrypted PDFs that were uploaded before extractedText persistence. */
async function ensureDocumentText(doc) {
  const existing = String(doc?.metadata?.extractedText || '').trim();
  if (existing.length > 20) return existing;
  if (!doc?.fileKey && !doc?.filePath) return '';
  const mime = String(doc.mimeType || '').toLowerCase();
  if (!mime.includes('pdf') && !String(doc.fileName || '').toLowerCase().endsWith('.pdf')) return '';

  try {
    let buffer = null;
    if (doc.fileKey && mongoReady()) {
      const decrypted = await fileVault.readFromGridFS(doc.fileKey, doc.userId);
      buffer = decrypted?.plaintext || null;
    } else if (doc.filePath) {
      const decrypted = fileVault.readStored(doc.filePath, doc.userId);
      buffer = decrypted?.plaintext || null;
    }
    if (!buffer) return '';

    const parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText();
    await parser.destroy?.();
    const text = String(parsed?.text || '').trim().slice(0, 120000);
    if (text && mongoReady() && doc._id) {
      Document.updateOne({ _id: doc._id }, { $set: { 'metadata.extractedText': text } }).catch(() => {});
    }
    return text;
  } catch (err) {
    console.warn('[RAG BACKFILL] PDF text read skipped:', err.message);
    return '';
  }
}

/** Split text into overlapping ~650-char chunks for retrieval. */
function chunkText(text, size = 650, overlap = 120) {
  const clean = String(text || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
  if (!clean) return [];
  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    const end = Math.min(clean.length, start + size);
    const slice = clean.slice(start, end).trim();
    if (slice) chunks.push(slice);
    if (end >= clean.length) break;
    start += size - overlap;
  }
  return chunks;
}

/** Score & retrieve top matching document passages for any user question (BM25-lite keyword + bigram). */
async function retrieveRelevantChunks(documents, query, focusDocId = null, topK = 6) {
  const qWords = String(query || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  const docs = focusDocId
    ? [...documents].sort((a, b) => (String(b._id) === String(focusDocId) ? 1 : 0) - (String(a._id) === String(focusDocId) ? 1 : 0))
    : documents;

  const scored = [];
  let lazyParsedCount = 0;
  for (const doc of docs.slice(0, 8)) {
    const hasText = String(doc?.metadata?.extractedText || '').trim().length > 20;
    if (!hasText && lazyParsedCount >= 2) continue;
    if (!hasText) lazyParsedCount++;
    const text = await ensureDocumentText(doc);
    if (!text) continue;
    const chunks = chunkText(text);
    const isFocus = focusDocId && String(doc._id) === String(focusDocId);
    chunks.forEach((content, idx) => {
      const lower = content.toLowerCase();
      let score = isFocus ? 1.5 : 0;
      for (const w of qWords) {
        if (lower.includes(w)) {
          const count = lower.split(w).length - 1;
          score += 2 + Math.min(count, 4) * 0.6;
        }
      }
      // Prefer earlier summary chunks when query is generic ("summarize", "overview", "what is this")
      if (qWords.length === 0 || /summar|overview|main|whole|entire|everything|question|all/i.test(query)) {
        score += Math.max(0, 1.5 - idx * 0.25);
      }
      scored.push({
        docId: String(doc._id || ''),
        title: doc.title || 'Document',
        chunkIndex: idx + 1,
        score,
        content,
      });
    });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, topK);
}

/** Load real patient context (profile + documents) for the authenticated user. */
async function loadPatientContext(req) {
  let user = null;
  let documents = [];
  let fromLocalStore = false;

  if (mongoReady()) {
    try {
      user = await User.findById(req.userId).lean();
      documents = await Document.find({ userId: req.userId }).sort({ documentDate: -1 }).lean();
      if (user) return { user, documents, fromLocalStore: false };
    } catch (err) {
      console.warn('AI context load failed, trying local store:', err.message);
    }
  }

  // Resilient local fallback
  try {
    const path = require('path');
    const fs = require('fs');
    const dataFile = path.join(__dirname, '../data/users.json');
    if (fs.existsSync(dataFile)) {
      const users = JSON.parse(fs.readFileSync(dataFile, 'utf-8') || '[]');
      user = users.find((u) => u._id === req.userId) || null;
      fromLocalStore = true;
    }
  } catch {}

  if (!user) {
    return null; // authenticated token referred to a user that no longer exists
  }
  return { user, documents, fromLocalStore };
}

/**
 * Extraction paths whose entities are trustworthy — machine-read from real
 * document content or human-entered/corrected. The dev demo filename
 * heuristics (demo-heuristic) and unreadable media ('none', legacy '')
 * are excluded so fabricated or unanchored values can never reach
 * clinical analysis or the OpenAI prompts.
 */
const TRUSTED_EXTRACTION_SOURCES = new Set([
  'client-text', // typed by the user
  'client-input', // entity payload reviewed in the UI
  'client-corrected', // human revised the record via PATCH
  'file-text', // .txt/.json/.csv/.hl7 payload
  'pdf-text', // real PDF text layer
  'pdf-ocr', // scanned/image-only PDF rendered to pixels and OCR-read
  'image-ocr', // tesseract scan of image pixels
]);

const patientFacts = (user, documents) => {
  const age = user?.dateOfBirth ? Math.floor((Date.now() - new Date(user.dateOfBirth)) / 31557600000) : null;
  const verified = (documents || []).filter((d) => TRUSTED_EXTRACTION_SOURCES.has(d.metadata?.extractionSource));
  return {
    name: user?.name || 'the patient',
    age,
    bloodGroup: user?.bloodGroup || null,
    allergies: user?.allergies || [],
    chronicConditions: user?.chronicConditions || [],
    documentCount: documents?.length || 0,
    verifiedDocumentCount: verified.length,
    documentTypes: [...new Set((documents || []).map((d) => d.documentType))],
    documentTitles: (documents || []).slice(0, 12).map((d) => `${d.title} (${d.documentType})`),
    // Only verified documents contribute values: extraction provenance decides
    biomarkers: verified
      .map((d) => (d.metadata?.extractedEntities || []).map((e) => `${e.name}: ${e.value}`))
      .flat()
      .slice(0, 25),
    medications: verified.map((d) => (d.metadata?.medications || [])).flat().slice(0, 20),
  };
};

// ------------------------------------------------------------------
// 1. Analyze history
// ------------------------------------------------------------------
const chatChecks = [
  body('messages').optional().isArray().withMessage('messages must be an array'),
];

router.post('/analyze-history', authMiddleware, aiLimiter, async (req, res, next) => {
  try {
    const ctx = await loadPatientContext(req);
    if (!ctx) return res.status(404).json({ error: 'User profile not found' });

    const facts = patientFacts(ctx.user, ctx.documents);

    if (hasGemini() || hasHuggingFace()) {
      try {
        const result = await llmChat([
          {
            role: 'system',
            content:
              'You are MediSage, a careful clinical health-synthesis assistant. Use ONLY the provided patient facts; never invent biomarker values. Biomarker/medication values appear only for documents with verified extraction provenance (machine-read or human-corrected); untrusted documents were excluded. Structure: 1) Clinical Overview 2) Botanical & Nutritional Guidance 3) Movement & Metabolic Protocol 4) Preventive Care Roadmap. Include a medical disclaimer line at the end.',
          },
          {
            role: 'user',
            content: `Patient facts (JSON):\n${JSON.stringify(facts, null, 2)}\n\nProduce the longitudinal synthesis.`,
          },
        ]);
        if (result?.content) {
          auditRecord({ action: 'ai_query', resourceType: 'ai', resourceId: null, req, userId: req.userId, meta: { kind: 'analyze_history', source: result.source, documents: facts.documentCount, verified: facts.verifiedDocumentCount } });
          return res.json({
            analysis: result.content,
            source: result.source,
            recommendations: buildStaticRecommendations(facts),
          });
        }
      } catch (llmErr) {
        console.warn('LLM analyze-history failed, using heuristic engine:', llmErr.message);
      }
    }

    auditRecord({ action: 'ai_query', resourceType: 'ai', resourceId: null, req, userId: req.userId, meta: { kind: 'analyze_history', source: 'heuristic', documents: facts.documentCount, verified: facts.verifiedDocumentCount } });

    // Deterministic heuristic synthesis (no key configured)
    return res.json({
      analysis: buildHeuristicAnalysis(facts),
      source: 'heuristic',
      recommendations: buildStaticRecommendations(facts),
    });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------------
// 2. Insurance matching (profile-driven, no longer hardcoded)
// ------------------------------------------------------------------
router.post('/recommend-insurance', authMiddleware, aiLimiter, async (req, res, next) => {
  try {
    const ctx = await loadPatientContext(req);
    if (!ctx) return res.status(404).json({ error: 'User profile not found' });

    const facts = patientFacts(ctx.user, ctx.documents);
    const body_ = req.body || {};
    const chronicConditions = body_.chronicConditions?.length ? body_.chronicConditions : facts.chronicConditions;
    const allergies = body_.allergies?.length ? body_.allergies : facts.allergies;
    const age = body_.age ?? facts.age ?? null;

    const chronicCount = (chronicConditions || []).length;
    const cardioRisk = (chronicConditions || []).some((c) => /hypertension|dyslipid|cardiac|coronary|heart/i.test(c));
    const metabolicRisk = (chronicConditions || []).some((c) => /diabet|metabolic|insulin/i.test(c));

    const plans = [
      {
        id: 'plan-1',
        name: 'CardioMetabolic Shield Plus',
        provider: 'Aethel Health & Wellness Alliance',
        tier: 'Comprehensive Tier 1',
        matchScore: Math.min(99, 80 + chronicCount * 7 + (cardioRisk ? 6 : 0) + (metabolicRisk ? 6 : 0)),
        premium: age != null && age > 55 ? '$210 / month' : '$165 / month',
        deductible: '$450 / year',
        annualCoverage: '$500,000',
        highlights: [
          cardioRisk ? 'Full cardiologist & lipid-clinic coverage with annual ApoB panel' : 'Annual preventive metabolic panel included',
          'Prescription drug rider — chronic medication copays capped',
          'Zero waiting period for declared pre-existing conditions',
          'Unlimited AI health screenings & digital vault storage',
        ],
        recommendedFor: cardioRisk || metabolicRisk
          ? 'Best match: your profile flags chronic cardiometabolic monitoring needs.'
          : 'Strong comprehensive default for preventive-first members.',
      },
      {
        id: 'plan-2',
        name: 'Greenhouse Shield Essential',
        provider: 'Verdant Mutual Healthcare',
        tier: 'Balanced Value',
        matchScore: Math.max(72, 92 - chronicCount * 5),
        premium: '$135 / month',
        deductible: '$950 / year',
        annualCoverage: '$250,000',
        highlights: [
          '80% OPD coverage for routine consultations',
          'Annual complete metabolic & radiology checkup',
          'Zero copay emergency room & hospitalization',
          'Discounted wellness and nutrition memberships',
        ],
        recommendedFor: 'Cost-effective coverage with strong catastrophic protection.',
      },
      {
        id: 'plan-3',
        name: 'Apex Heritage Elite Family',
        provider: 'Apex Sanctuary Health Network',
        tier: 'Executive High-Limit',
        matchScore: 88,
        premium: '$260 / month',
        deductible: '$200 / year',
        annualCoverage: '$1,000,000',
        highlights: [
          'Worldwide hospital network & specialist access',
          'Covers immediate family members under a shared deductible',
          'Comprehensive cancer & genetic screening riders',
          'Dedicated 24/7 physician line',
        ],
        recommendedFor: 'Premium choice for maximal coverage and family protection.',
      },
    ];

    const rankedPlans = plans.sort((a, b) => b.matchScore - a.matchScore);
    let summary = `Based on ${chronicCount} declared condition${chronicCount === 1 ? '' : 's'}${allergies?.length ? `, ${allergies.length} documented allerg${allergies.length === 1 ? 'y' : 'ies'}` : ''} and ${facts.documentCount} vaulted document${facts.documentCount === 1 ? '' : 's'}, these plans match your clinical risk profile.`;
    let source = 'heuristic';

    if (hasGemini() || hasHuggingFace()) {
      try {
        const llmRes = await llmChat([
          {
            role: 'system',
            content: 'You are MediSage Insurance Advisor. Given a patient risk profile and ranked insurance plans, write a concise 2-3 sentence personalized coverage summary explaining why the top plan fits their conditions, allergies, and preventive needs. Plain text only.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              age,
              chronicConditions,
              allergies,
              documentCount: facts.documentCount,
              topPlan: rankedPlans[0]?.name,
              plans: rankedPlans.map((p) => ({ name: p.name, matchScore: p.matchScore, premium: p.premium, deductible: p.deductible })),
            }),
          },
        ], 0.4);
        if (llmRes?.content) {
          summary = llmRes.content.trim();
          source = llmRes.source;
        }
      } catch (llmErr) {
        console.warn('LLM recommend-insurance failed, using deterministic summary:', llmErr.message);
      }
    }

    auditRecord({ action: 'insurance_query', resourceType: 'ai', resourceId: null, req, userId: req.userId, meta: { planCount: rankedPlans.length, source } });
    res.json({
      summary,
      source,
      profileFactors: { chronicConditions, allergies, age, cardioRisk, metabolicRisk },
      plans: rankedPlans,
    });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------------
// 3. Chat companion
// ------------------------------------------------------------------
router.post('/chat', authMiddleware, aiLimiter, validate(chatChecks), async (req, res, next) => {
  try {
    const messages = Array.isArray(req.body.messages)
      ? req.body.messages
          .filter((m) => m && typeof m.content === 'string' && (m.role === 'user' || m.role === 'assistant'))
          .map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) }))
          .slice(-12) // context window guard
      : [];
    const lastMessage = messages.length ? messages[messages.length - 1].content : '';
    const focusDocId = req.body.documentId || null;

    const ctx = await loadPatientContext(req);
    const facts = ctx ? patientFacts(ctx.user, ctx.documents) : null;
    const retrievedChunks = ctx?.documents?.length
      ? await retrieveRelevantChunks(ctx.documents, lastMessage, focusDocId, 6)
      : [];

    if (hasGemini() || hasHuggingFace()) {
      const ragContext = retrievedChunks.length
        ? retrievedChunks
            .map((c, i) => `[Source ${i + 1}: ${c.title} — excerpt ${c.chunkIndex}]\n${c.content}`)
            .join('\n\n---\n\n')
        : 'No readable document text was found yet.';

      const systemContent =
        'You are MediSage, an intelligent, versatile AI assistant that reads the user\'s uploaded documents accurately and answers any question clearly. ' +
        'Format every reply cleanly in GitHub-flavored Markdown (like ChatGPT/Claude): use short headings, **bold** key terms, clean bullet/numbered lists, and tables when comparing items. Keep answers well-structured and scannable. For math, use plain readable Unicode/text instead of raw LaTeX delimiters unless asked. ' +
        'Prioritize exact facts from the retrieved document excerpts below and cite the document title when referencing them. ' +
        'If the question is medical, add a short disclaimer. ' +
        'Patient profile: ' + JSON.stringify(facts || {}) +
        '\n\nRetrieved Document Excerpts:\n' + ragContext;

      const result = await llmChat([{ role: 'system', content: systemContent }, ...messages]);
      if (result?.content) {
        auditRecord({ action: 'ai_query', resourceType: 'ai', resourceId: focusDocId, req, userId: req.userId, meta: { kind: 'chat', source: result.source, chunks: retrievedChunks.length } });
        return res.json({ reply: result.content, source: result.source, sources: [...new Set(retrievedChunks.map((c) => c.title))] });
      }
    }

    auditRecord({ action: 'ai_query', resourceType: 'ai', resourceId: focusDocId, req, userId: req.userId, meta: { kind: 'chat', source: 'rag-local', chunks: retrievedChunks.length } });
    return res.json({
      reply: heuristicChat(lastMessage, facts, retrievedChunks),
      source: 'rag-local',
      sources: [...new Set(retrievedChunks.map((c) => c.title))],
    });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------------
// Heuristic fallback engines
// ------------------------------------------------------------------

const STATIC_RECOMMENDATIONS = (facts) => ([
  { category: 'Diet & Botanicals', title: 'Soluble Fiber Protocol', desc: 'Aim for 35g dietary fiber daily (oats, legumes, flaxseeds) to assist bile-acid binding.', badge: 'Nutrition' },
  { category: 'Activity', title: 'Zone-2 Steady Cardio', desc: '150 minutes of brisk walking or cycling weekly to support insulin sensitivity.', badge: 'Movement' },
  { category: 'Clinical Follow-up', title: 'Repeat Panel in 90 Days', desc: 'Recheck fasting lipids/metabolic panel and compare against your vault trajectory.', badge: 'Lab Work' },
  { category: 'Rest & Recovery', title: 'Circadian Sync', desc: 'Target 7.5 hours nightly sleep to reduce sympathetic vascular tone.', badge: 'Recovery' },
]);

function buildStaticRecommendations(facts) {
  return STATIC_RECOMMENDATIONS(facts);
}
function buildHeuristicAnalysis(facts) {
  const lines = [];
  const unverifiedCount = (facts.documentCount || 0) - (facts.verifiedDocumentCount || 0);
  lines.push('### MediSage Synthesis (heuristic engine — no OpenAI key configured)');
  lines.push('');
  lines.push(`**1. Clinical Overview** — Vault contains ${facts.documentCount} document(s)`);
  if (facts.documentTypes.length) lines.push(`   Types on file: ${facts.documentTypes.join(', ')}.`);
  if (unverifiedCount > 0) {
    lines.push(`   Provenance: ${facts.verifiedDocumentCount} verified (real text layer or human-corrected); ${unverifiedCount} without a trustworthy text layer — excluded from all values below.`);
  }
  if (facts.biomarkers.length) lines.push(`   Most recent verified biomarkers on record: ${facts.biomarkers.slice(0, 6).join('; ')}.`);
  else lines.push('   No verified biomarkers extracted yet — upload a lab report with a readable text layer to unlock longitudinal analysis.');
  if (facts.chronicConditions.length) lines.push(`   Declared conditions: ${facts.chronicConditions.join(', ')}.`);
  if (facts.allergies.length) lines.push(`   Documented allergies: ${facts.allergies.join(', ')} — always flag these to prescribers.`);
  lines.push('');
  lines.push('**2. Botanical & Nutritional Guidance** — daily soluble fiber (oats, flax, legumes), polyphenol-rich infusions (hibiscus, tulsi), and omega-3 intake via fish or microalgae oil support the lipid and endothelial pathways.');
  lines.push('**3. Movement** — Zone-2 aerobic sessions 4×/week plus 2 resistance sessions to maintain metabolic flexibility.');
  lines.push('**4. Preventive Roadmap** — schedule the next lab panel in 90 days and re-verify drug-interaction status before any new prescription.');
  lines.push('');
  lines.push('> MEDICAL DISCLAIMER: Informational only — never a substitute for professional medical advice.');
  return lines.join('\n');
}

function heuristicChat(lastMessage, facts, retrievedChunks = []) {
  const lower = String(lastMessage || '').toLowerCase();

  // If we retrieved real passages from uploaded documents, answer directly from them!
  if (retrievedChunks.length > 0) {
    const top = retrievedChunks.slice(0, 3);
    const uniqueTitles = [...new Set(top.map((c) => c.title))];
    const passages = top
      .map((c) => `**${c.title}**\n${c.content.slice(0, 520)}${c.content.length > 520 ? '…' : ''}`)
      .join('\n\n');
    return hasGemini() || hasHuggingFace()
      ? `From your uploaded document${uniqueTitles.length > 1 ? 's' : ''} (${uniqueTitles.join(', ')}):\n\n${passages}`
      : `From your uploaded document${uniqueTitles.length > 1 ? 's' : ''} (${uniqueTitles.join(', ')}):\n\n${passages}\n\n_(Tip: Add GEMINI_API_KEY or HF_TOKEN on the backend for full conversational LLM reasoning across these excerpts.)_`;
  }

  const biomarkerByName = (re) => {
    if (!facts) return null;
    const hit = facts.biomarkers.find((b) => re.test(b));
    return hit || null;
  };

  if (/list|files|docs|records|uploaded|show my|find my|insurance/.test(lower)) {
    if (facts && facts.documentTitles?.length) {
      return `Here are the records currently in your vault (${facts.documentCount} total):\n• ${facts.documentTitles.join('\n• ')}\n\nTap Vault to preview, rename, move, share, or delete any document.`;
    }
    return 'Your vault has no uploaded records yet. Go to Upload to add a lab report, prescription, scan, or insurance card.';
  }
  if (/allerg/.test(lower)) {
    return facts?.allergies?.length
      ? `Documented allergies on your profile: ${facts.allergies.join(', ')}. Always mention these before starting any new medication.`
      : 'No allergies are recorded on your profile yet. You can add them from Profile so your ICE pass and safety checks stay accurate.';
  }
  if (/blood/.test(lower)) {
    return facts?.bloodGroup
      ? `Your recorded blood group is ${facts.bloodGroup}. It is also highlighted on your 1-Click ICE Pass and FHIR Health ID.`
      : 'Your blood group is not set yet. Update it in your Profile to display it on your ICE Pass.';
  }
  if (/medication|medicine|prescription|dose|pill/.test(lower)) {
    return facts?.medications?.length
      ? `Verified medications on record: ${facts.medications.join(', ')}. Always confirm dosages with your prescribing doctor.`
      : 'No verified medication list is extracted yet. Upload a prescription to track active medications automatically.';
  }
  if (/visit|appoint|checklist|bring|prepare/.test(lower)) {
    return `For your next doctor visit, bring:\n• Photo ID & insurance card\n• Your 1-Click ICE Pass or FHIR Health ID\n• Current medications${facts?.medications?.length ? ` (${facts.medications.slice(0, 3).join(', ')})` : ''}\n• Recent lab reports (${facts?.documentCount || 0} record(s) in your vault)`;
  }
  if (/cholesterol|lipid|ldl|hdl/.test(lower)) {
    const value = biomarkerByName(/cholesterol|ldl|hdl|lipid/i);
    return value
      ? `From your verified records: ${value}. Gold-standard first steps remain soluble oat fiber, plant sterols, and zone-2 movement — then recheck in 8–12 weeks and compare with the trajectory in your vault.`
      : 'No lipid results are in your vault yet. Upload a lipid panel and I will map each value to its LOINC code and clinical reference range.';
  }
  if (/blood pressure|hypertension|\bbp\b/.test(lower)) {
    const value = biomarkerByName(/blood pressure|systolic|diastolic/i);
    return value
      ? `Verified from your vault: ${value}. Keep sodium moderate, maintain the prescribed regimen, and log home readings twice weekly.`
      : 'No blood-pressure readings stored yet. Upload a cardiology note or add a manual record for trend tracking.';
  }
  if (/hba1c|glucose|diabet/.test(lower)) {
    const value = biomarkerByName(/a1c|glucose|sugar/i);
    return value
      ? `Verified record: ${value}. Post-meal walks and fiber-forward meals meaningfully blunt post-prandial spikes.`
      : 'No glycemic data stored yet — upload your metabolic panel for longitudinal tracking.';
  }
  if (/interaction|drug|safe|combine/.test(lower)) {
    return 'The Pharmacodynamic Safety Guard is available — open the Safety Guard panel or the Sandbox Simulator to evaluate your current prescriptions against CYP450 metabolism, renal function, and your documented allergies.';
  }
  if (/summary|overview|health|report/.test(lower)) {
    return facts && facts.documentCount > 0
      ? `Your vault currently holds ${facts.documentCount} document(s)${facts.documentTitles?.length ? `: ${facts.documentTitles.slice(0, 4).join(', ')}` : ''}${facts.chronicConditions.length ? `. Declared conditions: ${facts.chronicConditions.join(', ')}` : ''}. Ask me about any specific record, medication, allergy, or biomarker!`
      : 'Your vault is empty right now — start by uploading a prescription or lab report and I will extract and track every biomarker.';
  }
  return facts && facts.documentCount > 0
    ? `I checked your vault (${facts.documentCount} record(s)${facts.bloodGroup ? `, Blood ${facts.bloodGroup}` : ''}). You can ask me to:\n• List your uploaded records\n• Check your allergies or medications\n• Prepare a doctor visit checklist\n• Explain cholesterol, blood pressure, or HbA1c results`
    : 'Your vault is ready! Upload a prescription, lab report, or scan and ask me to summarize it, check allergies/medications, or prepare a doctor visit checklist.';
}

module.exports = router;
