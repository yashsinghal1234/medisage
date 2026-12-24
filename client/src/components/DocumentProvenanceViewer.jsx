import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Pencil,
  MoreHorizontal,
  Sparkles,
  Send,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Info,
  FileText,
  ThumbsUp,
  Check,
  X,
  Download,
  ExternalLink,
} from 'lucide-react';
import { api, documentService, aiService } from '../services/api';

function isProblemStatus(status = '') {
  const s = String(status).toLowerCase();
  return /high|low|abnormal|elevated|critical|borderline|alert|flagged|risk|positive/.test(s);
}

const FAKE_PRESET_MARKERS = /evelyn reed|quest diagnostics|mild dyslipidemia, normal fasting glucose|fasting lipid panel showing total cholesterol 194/i;

function isFakePresetEntity(ent) {
  const id = String(ent?.id || '');
  return /^e[1-5]$/.test(id) && /cholesterol|hemoglobin a1c|creatinine, serum/i.test(ent?.name || ent?.label || '');
}

function mapDocumentToReview(rawDoc) {
  const rawEntities = Array.isArray(rawDoc.extractedEntities) && rawDoc.extractedEntities.length > 0
    ? rawDoc.extractedEntities
    : Array.isArray(rawDoc.metadata?.extractedEntities) && rawDoc.metadata.extractedEntities.length > 0
      ? rawDoc.metadata.extractedEntities
      : [];

  const cleanEntities = rawEntities.filter((ent) => !isFakePresetEntity(ent));

  const entities = cleanEntities.length > 0
    ? cleanEntities.map((ent, idx) => ({
        id: ent.id || `ent-${idx + 1}`,
        label: ent.name || ent.label || 'Extracted Finding',
        code: ent.code || 'CLINICAL',
        value: ent.value || '—',
        status: (ent.status || 'recorded').toLowerCase(),
        normalRange: ent.ref || ent.normalRange || 'Recorded',
        note: ent.note || (isProblemStatus(ent.status)
          ? `This value (${ent.value || '—'}) is outside or near the reference limit (${ent.ref || 'check lab sheet'}). Consider discussing it with your doctor.`
          : 'Within recorded reference range / noted in document.'),
        severity: isProblemStatus(ent.status) ? 'problem' : 'important',
      }))
    : (rawDoc.metadata?.biomarkers || []).filter((b) => !isFakePresetEntity(b)).map((b, idx) => ({
        id: `bm-${idx + 1}`,
        label: b.name || 'Biomarker',
        code: 'LOINC',
        value: b.value || '—',
        status: (b.status || 'recorded').toLowerCase(),
        normalRange: 'Recorded',
        note: 'Extracted from uploaded clinical record.',
        severity: isProblemStatus(b.status) ? 'problem' : 'important',
      }));

  const rawDate = rawDoc.documentDate || rawDoc.uploadDate || rawDoc.createdAt;
  const rawDescription = rawDoc.description || rawDoc.metadata?.extractedText || '';
  const description = FAKE_PRESET_MARKERS.test(rawDescription) ? '' : rawDescription;
  const rawDiagnosis = rawDoc.metadata?.diagnosis || '';
  const diagnosis = FAKE_PRESET_MARKERS.test(rawDiagnosis) ? '' : rawDiagnosis;
  const rawDoctor = rawDoc.metadata?.doctor || '';
  const doctor = FAKE_PRESET_MARKERS.test(rawDoctor) ? '' : rawDoctor;
  const rawHospital = rawDoc.metadata?.hospital || '';
  const facility = FAKE_PRESET_MARKERS.test(rawHospital) ? '' : rawHospital;
  const medications = Array.isArray(rawDoc.metadata?.medications) ? rawDoc.metadata.medications : [];

  const fullText = [rawDoc.title, description, diagnosis, ...medications].filter(Boolean).join(' ');
  const wordCount = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;

  return {
    id: rawDoc._id || rawDoc.id,
    title: rawDoc.title || 'Clinical Record',
    type: rawDoc.documentType || 'lab-report',
    date: rawDate ? new Date(rawDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Date not specified',
    doctor,
    facility,
    diagnosis,
    description,
    medications,
    tags: Array.isArray(rawDoc.tags) ? rawDoc.tags : [],
    wordCount,
    entities,
    raw: rawDoc,
  };
}

export const DocumentProvenanceViewer = ({ isOpen, onClose, initialDocId }) => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState(initialDocId || '');
  const [activeEntityId, setActiveEntityId] = useState(null);
  const [resolvedIds, setResolvedIds] = useState(() => new Set());
  const [mobilePane, setMobilePane] = useState('doc'); // 'doc' | 'comments' | 'ai'
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 768);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [customNotes, setCustomNotes] = useState([]);
  const [newNoteText, setNewNoteText] = useState('');
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState([]);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [filePreviewType, setFilePreviewType] = useState('');
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoading(true);
    documentService.getAll()
      .then((list) => {
        if (cancelled) return;
        const mapped = (Array.isArray(list) ? list : []).map(mapDocumentToReview);
        setDocs(mapped);
        const pick = initialDocId && mapped.some((d) => d.id === initialDocId)
          ? initialDocId
          : mapped[0]?.id || '';
        setSelectedDocId(pick);
      })
      .catch(() => {
        if (!cancelled) {
          const cached = (documentService.getCached() || []).map(mapDocumentToReview);
          setDocs(cached);
          setSelectedDocId(initialDocId || cached[0]?.id || '');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [isOpen, initialDocId]);

  const doc = useMemo(
    () => docs.find((d) => d.id === selectedDocId) || docs[0] || null,
    [docs, selectedDocId]
  );

  // Build AI highlight comment cards whenever doc changes
  const commentItems = useMemo(() => {
    if (!doc) return [];
    const items = [];

    doc.entities.forEach((ent) => {
      items.push({
        id: ent.id,
        author: ent.severity === 'problem' ? 'AI Risk Flag' : 'AI Highlight',
        role: ent.severity === 'problem' ? 'problem' : 'important',
        badge: ent.status === 'recorded' ? ent.code : ent.status,
        text: `${ent.label}: ${ent.value}. ${ent.note}`,
        meta: ent.normalRange && ent.normalRange !== 'Recorded' ? `Ref: ${ent.normalRange}` : ent.code,
        entityId: ent.id,
      });
    });

    if (doc.diagnosis) {
      items.push({
        id: 'diag-summary',
        author: 'Key Diagnosis',
        role: 'important',
        badge: 'Important',
        text: doc.diagnosis,
        meta: doc.doctor,
        entityId: 'diagnosis',
      });
    }

    if (doc.medications.length > 0) {
      items.push({
        id: 'med-note',
        author: 'Medication Check',
        role: 'important',
        badge: `${doc.medications.length} active`,
        text: `Active regimen noted: ${doc.medications.join(', ')}. Verify dosages and allergy safety before making changes.`,
        meta: 'Rx Review',
        entityId: 'medications',
      });
    }

    if (items.length === 0) {
      items.push({
        id: 'ai-overview',
        author: 'AI Reviewer',
        role: 'important',
        badge: 'Ready',
        text: 'No abnormal biomarkers were automatically flagged in this file yet. You can ask AI on the left to summarize key points or add your own notes below.',
        meta: doc.type,
        entityId: null,
      });
    }

    return [...items, ...customNotes];
  }, [doc, customNotes]);

  const unresolvedCount = commentItems.filter((c) => !resolvedIds.has(c.id)).length;

  useEffect(() => {
    if (!doc) return;
    setDraftTitle(doc.title);
    setAiMessages([
      {
        role: 'assistant',
        content: `I'm your AI medical assistant reviewing "${doc.title}". Ask me to highlight problems, explain terms, or list follow-up questions for your doctor.`,
      },
    ]);
  }, [doc?.id]);

  // Fetch the ACTUAL uploaded file (PDF / image) from /api/documents/:id/file
  useEffect(() => {
    if (!isOpen || !doc?.id) {
      setFilePreviewUrl(null);
      setFilePreviewType('');
      setFileError('');
      return;
    }
    let cancelled = false;
    let objectUrl = null;
    setFileLoading(true);
    setFileError('');
    setFilePreviewUrl(null);
    setFilePreviewType('');

    api.get(`/documents/${doc.id}/file`, { responseType: 'blob', timeout: 25000 })
      .then((res) => {
        if (cancelled) return;
        const mime = res.headers?.['content-type'] || res.data?.type || doc.raw?.mimeType || '';
        const blob = res.data instanceof Blob ? res.data : new Blob([res.data], { type: mime });
        objectUrl = URL.createObjectURL(blob);
        setFilePreviewUrl(objectUrl);
        setFilePreviewType(mime);
      })
      .catch(() => {
        if (cancelled) return;
        setFileError('Could not load the original file preview right now. Tap refresh or re-upload the file to attach it cleanly.');
      })
      .finally(() => {
        if (!cancelled) setFileLoading(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, doc?.id]);

  if (!isOpen) return null;

  const toggleResolve = (id) => {
    setResolvedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSaveTitle = async () => {
    const trimmed = draftTitle.trim();
    if (!doc || !trimmed || trimmed === doc.title) {
      setEditingTitle(false);
      return;
    }
    setDocs((prev) => prev.map((d) => (d.id === doc.id ? { ...d, title: trimmed } : d)));
    setEditingTitle(false);
    await documentService.update(doc.id, { title: trimmed });
  };

  const handleAskAi = async (e) => {
    e?.preventDefault();
    const q = aiInput.trim();
    if (!q || aiLoading || !doc) return;
    const nextThread = [...aiMessages, { role: 'user', content: q }];
    setAiMessages(nextThread);
    setAiInput('');
    setAiLoading(true);

    try {
      const contextPrompt = `Regarding document "${doc.title}" (${doc.type}, ${doc.date}, Dr: ${doc.doctor}). Diagnosis: ${doc.diagnosis || 'none'}. Findings: ${doc.entities.map((en) => `${en.label}=${en.value} (${en.status})`).join('; ') || 'none'}. Question: ${q}`;
      const reply = await aiService.askChat([
        ...nextThread.slice(-4, -1),
        { role: 'user', content: contextPrompt },
      ]);
      setAiMessages([...nextThread, { role: 'assistant', content: reply }]);
    } catch {
      setAiMessages([
        ...nextThread,
        { role: 'assistant', content: 'I could not reach the AI service right now. Review the highlighted findings on the right for key takeaways.' },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    const t = newNoteText.trim();
    if (!t) return;
    setCustomNotes((prev) => [
      {
        id: `note-${Date.now()}`,
        author: 'You',
        role: 'note',
        badge: 'Note',
        text: t,
        meta: 'Just now',
        entityId: activeEntityId,
      },
      ...prev,
    ]);
    setNewNoteText('');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#f3f3f1',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-sans)',
        color: '#171717',
      }}
    >
      {/* ================= TOP EDITORIAL BAR ================= */}
      <div
        style={{
          height: '58px',
          backgroundColor: '#fafaf8',
          borderBottom: '1px solid #e6e5e0',
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          onClick={() => {
            if (isMobile && mobilePane !== 'doc') setMobilePane('doc');
            else onClose();
          }}
          aria-label="Back"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            border: '1px solid #e6e5e0',
            backgroundColor: '#ffffff',
            color: '#171717',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <ArrowLeft size={17} />
        </button>

        {/* Center Title + Word Count */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {editingTitle ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', maxWidth: '420px', width: '100%' }}>
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveTitle();
                  if (e.key === 'Escape') setEditingTitle(false);
                }}
                autoFocus
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: '1px solid #171717',
                  borderRadius: '8px',
                  padding: '5px 10px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={handleSaveTitle}
                style={{ border: 'none', background: '#171717', color: '#fff', borderRadius: '8px', width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <Check size={14} />
              </button>
              <button
                type="button"
                onClick={() => setEditingTitle(false)}
                style={{ border: '1px solid #e4e4e7', background: '#fff', color: '#171717', borderRadius: '8px', width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#171717', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '62vw' }}>
                {doc?.title || 'Document Review'}
              </span>
              {doc && !isMobile && (
                <span style={{ fontSize: '12px', color: '#787774', whiteSpace: 'nowrap' }}>
                  {doc.wordCount} words
                </span>
              )}
            </>
          )}
        </div>

        {/* Right Edit / Close Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {doc && !editingTitle && (
            <button
              type="button"
              onClick={() => setEditingTitle(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                border: '1px solid #e6e5e0',
                backgroundColor: '#ffffff',
                color: '#171717',
                borderRadius: '10px',
                padding: '6px 11px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Pencil size={13} />
              <span>Edit</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="More options"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              border: '1px solid #e6e5e0',
              backgroundColor: '#ffffff',
              color: '#52525b',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* ================= MAIN WORKSPACE (3-pane desktop / single-pane mobile) ================= */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* ---- LEFT PANE: ASK AI ASSISTANT ---- */}
        {(!isMobile || mobilePane === 'ai') && (
        <div
          style={{
            width: isMobile ? '100%' : '290px',
            minWidth: isMobile ? '100%' : '260px',
            backgroundColor: '#fafaf8',
            borderRight: isMobile ? 'none' : '1px solid #e6e5e0',
            display: 'flex',
            flexDirection: 'column',
            padding: '16px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: '#171717', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={14} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#171717' }}>AI Assistant</span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: '2px' }}>
            {aiMessages.map((msg, i) => (
              <div
                key={i}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor: msg.role === 'user' ? '#171717' : '#ffffff',
                  color: msg.role === 'user' ? '#ffffff' : '#262626',
                  border: msg.role === 'user' ? 'none' : '1px solid #e8e7e3',
                  borderRadius: '14px',
                  padding: '9px 12px',
                  fontSize: '12.5px',
                  lineHeight: 1.45,
                  maxWidth: '94%',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {msg.content}
              </div>
            ))}
            {aiLoading && (
              <div style={{ fontSize: '12px', color: '#787774', padding: '4px 6px' }}>
                Analyzing document...
              </div>
            )}
          </div>

          <form onSubmit={handleAskAi} style={{ marginTop: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#ffffff',
                border: '1px solid #deddd8',
                borderRadius: '14px',
                padding: '6px 6px 6px 12px',
              }}
            >
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ask AI for help..."
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: 'none',
                  outline: 'none',
                  backgroundColor: 'transparent',
                  fontSize: '13px',
                  color: '#171717',
                }}
              />
              <button
                type="submit"
                disabled={aiLoading || !aiInput.trim()}
                aria-label="Send question"
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: aiInput.trim() ? '#171717' : '#e5e5e0',
                  color: aiInput.trim() ? '#ffffff' : '#8a8984',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: aiInput.trim() ? 'pointer' : 'default',
                  flexShrink: 0,
                }}
              >
                <Send size={14} />
              </button>
            </div>
          </form>
        </div>
        )}

        {/* ---- CENTER PANE: HIGHLIGHTED DOCUMENT PAPER ---- */}
        {(!isMobile || mobilePane === 'doc') && (
        <div
          style={{
            flex: 1,
            width: isMobile ? '100%' : 'auto',
            minWidth: 0,
            overflowY: 'auto',
            padding: isMobile ? '16px 14px 116px' : '22px 18px 34px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            backgroundColor: '#f3f3f1',
            boxSizing: 'border-box',
          }}
        >
          {loading ? (
            <div style={{ padding: '48px 20px', color: '#787774', fontSize: '14px' }}>
              Loading document...
            </div>
          ) : !doc ? (
            <div style={{ padding: '48px 24px', textAlign: 'center', color: '#787774', fontSize: '14px' }}>
              <FileText size={32} style={{ margin: '0 auto 10px', opacity: 0.45 }} />
              No document selected. Upload a record to inspect AI highlights.
            </div>
          ) : (
            <article
              style={{
                width: '100%',
                maxWidth: '720px',
                backgroundColor: '#ffffff',
                borderRadius: '18px',
                border: '1px solid #e6e5e0',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.04)',
                padding: 'clamp(22px, 5vw, 44px)',
                boxSizing: 'border-box',
                lineHeight: 1.65,
              }}
            >
              {/* Title */}
              <h1 style={{ fontSize: 'clamp(22px, 4.5vw, 30px)', fontWeight: 800, color: '#171717', margin: '0 0 8px', letterSpacing: '-0.025em', lineHeight: 1.2 }}>
                {doc.title}
              </h1>
              <div style={{ fontSize: '12.5px', color: '#787774', marginBottom: '18px' }}>
                {[doc.type.replace('-', ' ').toUpperCase(), doc.date, doc.doctor].filter(Boolean).join(' · ')}
              </div>

              {/* ACTUAL UPLOADED FILE PREVIEW (Image / PDF) */}
              <div style={{ marginBottom: '22px' }}>
                {fileLoading ? (
                  <div style={{ backgroundColor: '#f8f8f6', border: '1px solid #e6e5e0', borderRadius: '14px', padding: '28px 16px', textAlign: 'center', fontSize: '13px', color: '#787774' }}>
                    Loading your uploaded file...
                  </div>
                ) : filePreviewUrl ? (
                  <div style={{ border: '1px solid #e6e5e0', borderRadius: '14px', overflow: 'hidden', backgroundColor: '#fafaf8' }}>
                    {filePreviewType.startsWith('image/') ? (
                      <img
                        src={filePreviewUrl}
                        alt={doc.title}
                        style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '72vh', objectFit: 'contain', backgroundColor: '#ffffff' }}
                      />
                    ) : isMobile ? (
                      <div style={{ padding: '28px 20px', textAlign: 'center', backgroundColor: '#ffffff' }}>
                        <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: '#fef2f2', color: '#dc2626', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                          <FileText size={28} />
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: '#171717', marginBottom: '4px', wordBreak: 'break-word' }}>
                          {doc.raw?.fileName || `${doc.title}.pdf`}
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#787774', marginBottom: '18px' }}>
                          PDF Document · Tap Open to view full-screen
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <a
                            href={filePreviewUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', height: '44px', borderRadius: '999px', backgroundColor: '#171717', color: '#ffffff', fontSize: '13.5px', fontWeight: 700, textDecoration: 'none' }}
                          >
                            <ExternalLink size={14} /> Open PDF
                          </a>
                          <a
                            href={filePreviewUrl}
                            download={doc.raw?.fileName || `${doc.title.replace(/\s+/g, '_')}.pdf`}
                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', height: '44px', borderRadius: '999px', border: '1px solid #d6d3cd', backgroundColor: '#ffffff', color: '#171717', fontSize: '13.5px', fontWeight: 700, textDecoration: 'none' }}
                          >
                            <Download size={14} /> Save
                          </a>
                        </div>
                      </div>
                    ) : (
                      <iframe
                        src={filePreviewUrl}
                        title={doc.title}
                        style={{ display: 'block', width: '100%', height: '60vh', border: 'none', backgroundColor: '#ffffff' }}
                      />
                    )}
                    {(!isMobile || filePreviewType.startsWith('image/')) && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', padding: '10px 12px', borderTop: '1px solid #e6e5e0', backgroundColor: '#fafaf8' }}>
                        <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#52525b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {doc.raw?.fileName || doc.title}
                        </span>
                        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                          <a
                            href={filePreviewUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '5px 10px', borderRadius: '999px', border: '1px solid #deddd8', backgroundColor: '#ffffff', color: '#171717', fontSize: '11.5px', fontWeight: 700, textDecoration: 'none' }}
                          >
                            <ExternalLink size={12} /> Open
                          </a>
                          <a
                            href={filePreviewUrl}
                            download={doc.raw?.fileName || `${doc.title.replace(/\s+/g, '_')}`}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '5px 10px', borderRadius: '999px', border: 'none', backgroundColor: '#171717', color: '#ffffff', fontSize: '11.5px', fontWeight: 700, textDecoration: 'none' }}
                          >
                            <Download size={12} /> Save
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                ) : fileError ? (
                  <div style={{ backgroundColor: '#f8f8f6', border: '1px dashed #d6d3cd', borderRadius: '14px', padding: '14px 16px', fontSize: '12.5px', color: '#6b6a66' }}>
                    {fileError}
                  </div>
                ) : null}
              </div>

              {/* Warm Cream Highlighted Summary Lead (only when real description exists) */}
              {doc.description && (
                <p
                  style={{
                    backgroundColor: '#fdf6e7',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    fontSize: '14.5px',
                    color: '#2b2924',
                    margin: '0 0 22px',
                  }}
                >
                  {doc.description}
                </p>
              )}

              {/* Key Diagnosis Blockquote */}
              {doc.diagnosis && (
                <>
                  <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#171717', margin: '0 0 10px' }}>
                    Key Impression &amp; Diagnosis
                  </h2>
                  <blockquote
                    onClick={() => setActiveEntityId('diagnosis')}
                    style={{
                      borderLeft: '3px solid #171717',
                      margin: '0 0 22px',
                      padding: '8px 16px',
                      fontStyle: 'italic',
                      fontSize: '14.5px',
                      color: '#262626',
                      backgroundColor: activeEntityId === 'diagnosis' ? '#dbeafe' : 'transparent',
                      borderRadius: '0 8px 8px 0',
                      cursor: 'pointer',
                    }}
                  >
                    &ldquo;{doc.diagnosis}&rdquo; — {doc.doctor}
                  </blockquote>
                </>
              )}

              {/* Highlighted Clinical Findings & Problems */}
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#171717', margin: '0 0 12px' }}>
                AI Highlighted Findings
              </h2>
              {doc.entities.length === 0 ? (
                <p
                  style={{
                    backgroundColor: '#e8f1ff',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    fontSize: '14px',
                    color: '#1e3a5f',
                    margin: '0 0 18px',
                  }}
                >
                  This document is stored safely in your vault. Ask AI in the assistant panel to summarize it, explain any terms, or flag questions to ask your doctor.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '22px' }}>
                  {doc.entities.map((ent) => {
                    const isProblem = ent.severity === 'problem';
                    const isSelected = activeEntityId === ent.id;
                    const bg = isSelected
                      ? '#dbeafe'
                      : isProblem
                        ? '#fef2f2'
                        : '#f5f7f4';
                    const accent = isSelected
                      ? '#1d4ed8'
                      : isProblem
                        ? '#b91c1c'
                        : '#0f3e17';
                    return (
                      <div
                        key={ent.id}
                        onClick={() => {
                          setActiveEntityId(ent.id);
                          setMobilePane('comments');
                        }}
                        style={{
                          backgroundColor: bg,
                          borderLeft: `3px solid ${accent}`,
                          borderRadius: '0 10px 10px 0',
                          padding: '10px 14px',
                          cursor: 'pointer',
                          transition: 'background-color 0.15s',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 700, color: '#171717' }}>
                            {ent.label}
                          </span>
                          <span style={{ fontSize: '13.5px', fontWeight: 800, color: accent }}>
                            {ent.value}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#57534e', marginTop: '2px' }}>
                          {isProblem ? 'Needs attention' : 'Key value'} · {ent.normalRange}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Medications */}
              {doc.medications.length > 0 && (
                <>
                  <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#171717', margin: '0 0 8px' }}>
                    Medications Mentioned
                  </h2>
                  <ul
                    onClick={() => setActiveEntityId('medications')}
                    style={{
                      margin: '0 0 18px',
                      padding: '10px 14px 10px 30px',
                      backgroundColor: activeEntityId === 'medications' ? '#dbeafe' : '#f8f8f6',
                      borderRadius: '10px',
                      fontSize: '14px',
                      color: '#262626',
                      cursor: 'pointer',
                    }}
                  >
                    {doc.medications.map((m, i) => (
                      <li key={i} style={{ marginBottom: '4px' }}>{m}</li>
                    ))}
                  </ul>
                </>
              )}

              {/* Switch between other vault docs quickly */}
              {docs.length > 1 && (
                <div style={{ marginTop: '28px', paddingTop: '16px', borderTop: '1px solid #ecebe6' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#787774', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                    Other Records in Vault
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {docs.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDocId(d.id)}
                        style={{
                          border: d.id === doc.id ? '1px solid #171717' : '1px solid #e4e3de',
                          backgroundColor: d.id === doc.id ? '#171717' : '#ffffff',
                          color: d.id === doc.id ? '#ffffff' : '#3f3f46',
                          borderRadius: '999px',
                          padding: '5px 12px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {d.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )}
        </div>
        )}

        {/* ---- RIGHT PANE: AI HIGHLIGHTS & COMMENTS ---- */}
        {(!isMobile || mobilePane === 'comments') && (
        <div
          style={{
            width: isMobile ? '100%' : '310px',
            minWidth: isMobile ? '100%' : '270px',
            backgroundColor: '#fafaf8',
            borderLeft: isMobile ? 'none' : '1px solid #e6e5e0',
            display: 'flex',
            flexDirection: 'column',
            padding: '16px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', fontWeight: 700, color: '#171717' }}>
              <MessageSquare size={14} />
              <span>AI Highlights</span>
            </div>
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: unresolvedCount > 0 ? '#b45309' : '#15803d', backgroundColor: unresolvedCount > 0 ? '#fef3c7' : '#dcfce7', padding: '2px 8px', borderRadius: '999px' }}>
              {unresolvedCount} open
            </span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: '2px' }}>
            {commentItems.map((item) => {
              const isResolved = resolvedIds.has(item.id);
              const isFocused = activeEntityId && activeEntityId === item.entityId;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (item.entityId) setActiveEntityId(item.entityId);
                  }}
                  style={{
                    backgroundColor: '#ffffff',
                    border: isFocused ? '1.5px solid #2563eb' : '1px solid #e6e5e0',
                    borderRadius: '14px',
                    padding: '12px',
                    cursor: item.entityId ? 'pointer' : 'default',
                    opacity: isResolved ? 0.65 : 1,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#171717' }}>
                      {item.role === 'problem' ? (
                        <AlertTriangle size={13} color="#dc2626" />
                      ) : item.role === 'note' ? (
                        <ThumbsUp size={13} color="#2563eb" />
                      ) : (
                        <Info size={13} color="#0f3e17" />
                      )}
                      <span>{item.author}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleResolve(item.id);
                      }}
                      style={{
                        border: 'none',
                        backgroundColor: isResolved ? '#dcfce7' : '#f4f4f2',
                        color: isResolved ? '#15803d' : '#52525b',
                        borderRadius: '999px',
                        padding: '2px 8px',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                      }}
                    >
                      {isResolved && <CheckCircle2 size={10} />}
                      {isResolved ? 'Resolved' : 'Resolve'}
                    </button>
                  </div>

                  <div style={{ fontSize: '12.5px', color: '#3f3f46', lineHeight: 1.45 }}>
                    {item.text}
                  </div>
                  <div style={{ fontSize: '11px', color: '#8a8984', marginTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{item.meta}</span>
                    <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{item.badge}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Personal Note */}
          <form onSubmit={handleAddNote} style={{ marginTop: '12px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type="text"
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Add a note or question..."
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: '1px solid #deddd8',
                  borderRadius: '10px',
                  padding: '8px 10px',
                  fontSize: '12.5px',
                  backgroundColor: '#ffffff',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                disabled={!newNoteText.trim()}
                style={{
                  border: 'none',
                  backgroundColor: newNoteText.trim() ? '#171717' : '#e5e5e0',
                  color: newNoteText.trim() ? '#ffffff' : '#8a8984',
                  borderRadius: '10px',
                  padding: '0 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: newNoteText.trim() ? 'pointer' : 'default',
                }}
              >
                Add
              </button>
            </div>
          </form>
        </div>
        )}

        {/* ---- MOBILE FLOATING DUAL-CIRCLE ACTION DOCK ---- */}
        {isMobile && mobilePane === 'doc' && (
          <div
            style={{
              position: 'fixed',
              left: '50%',
              bottom: 'calc(20px + env(safe-area-inset-bottom, 0px))',
              transform: 'translateX(-50%)',
              zIndex: 10000,
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            {/* Connected Pill: Highlights Circle + Arrow Bridge */}
            <button
              type="button"
              onClick={() => setMobilePane('comments')}
              aria-label="Open AI highlights"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#0a0a0a',
                  borderRadius: '999px',
                  padding: '4px 14px 4px 4px',
                  boxShadow: '0 12px 28px rgba(0,0,0,0.28)',
                }}
              >
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '999px',
                    backgroundColor: '#fef3c7',
                    color: '#111111',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <AlertTriangle size={22} color="#b45309" />
                </div>
                <span style={{ color: '#ffffff', fontSize: '13px', fontWeight: 800, marginLeft: '10px', letterSpacing: '0.02em' }}>
                  • →
                </span>
              </div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  backgroundColor: '#0a0a0a',
                  color: '#ffffff',
                  borderRadius: '999px',
                  padding: '3px 9px',
                  fontSize: '11px',
                  fontWeight: 700,
                }}
              >
                <span>Flags</span>
                <span style={{ backgroundColor: '#27272a', color: '#e4e4e7', borderRadius: '999px', padding: '1px 6px', fontSize: '10px' }}>
                  {unresolvedCount}
                </span>
              </span>
            </button>

            {/* Standalone Circle: Ask AI */}
            <button
              type="button"
              onClick={() => setMobilePane('ai')}
              aria-label="Open Ask AI assistant"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: '58px',
                  height: '58px',
                  borderRadius: '999px',
                  backgroundColor: '#0a0a0a',
                  padding: '4px',
                  boxShadow: '0 12px 28px rgba(0,0,0,0.28)',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '999px',
                    backgroundColor: '#e9e2fb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sparkles size={22} color="#1b1724" />
                </div>
              </div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  backgroundColor: '#0a0a0a',
                  color: '#ffffff',
                  borderRadius: '999px',
                  padding: '3px 9px',
                  fontSize: '11px',
                  fontWeight: 700,
                }}
              >
                <span>Ask AI</span>
                <span style={{ backgroundColor: '#ffffff', color: '#0a0a0a', borderRadius: '999px', padding: '1px 5px', fontSize: '10px', fontWeight: 800 }}>
                  AI
                </span>
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
