import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { VaultLayout } from '../components/VaultLayout';
import { PillBadge } from '../components/PillBadge';
import { BiomarkerTrajectoryDashboard } from '../components/BiomarkerTrajectoryDashboard';
import { DocumentProvenanceViewer } from '../components/DocumentProvenanceViewer';
import { DrugSafetyGuard } from '../components/DrugSafetyGuard';
import { AiMascot } from '../components/AiMascot';
import { MarkdownMessage } from '../components/MarkdownMessage';
import {
  Search,
  RefreshCw,
  Sparkles,
  ArrowUp,
  Paperclip,
  PieChart,
  Lightbulb,
  ShieldCheck,
  RotateCcw,
  FileText,
  Lock,
  Plus,
  ChevronRight,
  History,
  Trash2,
  X,
} from 'lucide-react';
import { aiService, documentService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AIInsights = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('ask'); // 'ask' | 'synthesis' | 'biomarkers'
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);
  const [provenanceOpen, setProvenanceOpen] = useState(false);
  const [deeperResearch, setDeeperResearch] = useState(false);
  const [showSavedPrompts, setShowSavedPrompts] = useState(false);
  const historyKey = `medisage_ai_history_${user?._id || user?.id || 'default'}`;

  const loadSavedSessions = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(historyKey) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  };

  const [sessions, setSessions] = useState(() => loadSavedSessions());
  const [activeSessionId, setActiveSessionId] = useState(() => {
    const existing = loadSavedSessions();
    return existing[0]?.id || `chat-${Date.now()}`;
  });
  const [showHistory, setShowHistory] = useState(false);
  const [showAttachSheet, setShowAttachSheet] = useState(false);
  const [vaultDocs, setVaultDocs] = useState(() => documentService.getCached());
  const [attachedDoc, setAttachedDoc] = useState(null);
  const [chatMessages, setChatMessages] = useState(() => {
    const existing = loadSavedSessions();
    return Array.isArray(existing[0]?.messages) ? existing[0].messages : [];
  });
  const [inputMsg, setInputMsg] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Sync active conversation into localStorage history whenever messages change
  useEffect(() => {
    if (!chatMessages.length) return;
    const firstUserMsg = chatMessages.find((m) => m.role === 'user')?.content || 'New conversation';
    const title = firstUserMsg.length > 42 ? `${firstUserMsg.slice(0, 42)}…` : firstUserMsg;
    setSessions((prev) => {
      const existing = prev.find((s) => s.id === activeSessionId);
      const updatedSession = {
        id: activeSessionId,
        title: existing?.title || title,
        updatedAt: new Date().toISOString(),
        messages: chatMessages.slice(-60),
      };
      const next = [updatedSession, ...prev.filter((s) => s.id !== activeSessionId)].slice(0, 30);
      try {
        localStorage.setItem(historyKey, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, [chatMessages, activeSessionId, historyKey]);

  const startNewChat = () => {
    setActiveSessionId(`chat-${Date.now()}`);
    setChatMessages([]);
    setShowHistory(false);
  };

  const openSession = (session) => {
    setActiveSessionId(session.id);
    setChatMessages(Array.isArray(session.messages) ? session.messages : []);
    setShowHistory(false);
  };

  const deleteSession = (sessionId, e) => {
    e.stopPropagation();
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== sessionId);
      try {
        localStorage.setItem(historyKey, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
    if (activeSessionId === sessionId) {
      setActiveSessionId(`chat-${Date.now()}`);
      setChatMessages([]);
    }
  };

  useEffect(() => {
    loadAnalysis();
  }, []);

  const loadAnalysis = async () => {
    setLoading(true);
    try {
      const data = await aiService.analyzeHistory({
        userId: user?._id,
        allergies: user?.allergies,
        chronicConditions: user?.chronicConditions,
      });
      setInsights(data);
    } catch (err) {
      console.error('Failed to load AI analysis:', err);
    } finally {
      setLoading(false);
    }
  };

  const sendPrompt = async (promptText) => {
    const clean = (promptText || '').trim();
    if (!clean || chatLoading) return;

    const userMessage = { role: 'user', content: clean };
    const updated = [...chatMessages, userMessage];
    setChatMessages(updated);
    setInputMsg('');
    setShowSavedPrompts(false);
    setChatLoading(true);

    try {
      if (deeperResearch) {
        const deep = await aiService.analyzeHistory({
          userId: user?._id,
          allergies: user?.allergies,
          chronicConditions: user?.chronicConditions,
          focusPrompt: clean,
        });
        setInsights(deep);
        setChatMessages([
          ...updated,
          { role: 'assistant', content: deep?.analysis || 'Completed deep vault synthesis.' },
        ]);
      } else {
        const reply = await aiService.askChat(updated, attachedDoc?._id || null);
        setChatMessages([...updated, { role: 'assistant', content: reply }]);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setChatMessages([
        ...updated,
        { role: 'assistant', content: 'Unable to reach the AI clinical assistant right now. Please try again.' },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    await sendPrompt(inputMsg);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt(inputMsg);
    }
  };

  const firstName = (user?.name || 'Patient').trim().split(/\s+/)[0];

  const starterCards = [
    {
      icon: PieChart,
      title: 'Synthesize Lab Data',
      desc: 'Summarize my uploaded lab panels, biomarkers, and key trends.',
      prompt: 'Summarize my uploaded lab results and highlight any out-of-range biomarkers.',
    },
    {
      icon: Lightbulb,
      title: 'Medication Safety',
      desc: 'Check my prescribed medications and allergies for potential interactions.',
      prompt: 'Check interactions across my medications and documented allergies.',
    },
    {
      icon: ShieldCheck,
      title: 'Doctor Visit Prep',
      desc: 'Generate focused follow-up questions for my next physician appointment.',
      prompt: 'What follow-up questions should I ask my doctor based on my health vault?',
    },
  ];

  const savedPrompts = [
    'Explain my most recent blood work in plain language',
    'What preventive screenings should I schedule next?',
    'Summarize my active medications and dosages',
  ];

  return (
    <VaultLayout
      section="Clinical Vault"
      breadcrumb="Ask AI"
      hideMobileTopbar
      rightAction={
        <div style={{ display: 'flex', backgroundColor: '#eef4ef', borderRadius: '9px', padding: '3px', gap: '2px' }}>
          {[
            { id: 'ask', label: 'Ask AI' },
            { id: 'synthesis', label: 'Vault Synthesis' },
            { id: 'biomarkers', label: 'Biomarkers & Safety' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                backgroundColor: activeTab === tab.id ? '#ffffff' : 'transparent',
                color: '#0f3e17',
                border: 'none',
                borderRadius: '7px',
                padding: '5px 11px',
                fontSize: '12px',
                fontWeight: activeTab === tab.id ? 600 : 500,
                cursor: 'pointer',
                boxShadow: activeTab === tab.id ? '0 1px 3px rgba(15, 62, 23, 0.1)' : 'none',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      }
    >
      {/* ================= MOBILE ASK AI VIEW (<= 768px) ================= */}
      <div className="mobile-app-view">
        <div
          style={{
            backgroundColor: '#fbf8f2',
            minHeight: '100svh',
            display: 'flex',
            flexDirection: 'column',
            padding: '18px 18px calc(130px + env(safe-area-inset-bottom, 0px))',
            color: '#161616',
            fontFamily: 'var(--font-sans)',
            boxSizing: 'border-box',
          }}
        >
          {/* Top Eyebrow */}
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#6e6a62', textTransform: 'uppercase', marginBottom: '2px' }}>
            MEDICAL VAULT
          </div>

          {/* Title + History + Lavender + New chat Pill */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', gap: '8px' }}>
            <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '34px', fontWeight: 800, color: '#161616', margin: 0, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
              Ask AI
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setShowHistory(true)}
                aria-label="Chat history"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  backgroundColor: '#faf7f1',
                  color: '#1b1724',
                  border: '1px solid #e6e0d5',
                  borderRadius: '999px',
                  padding: '9px 12px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <History size={14} />
                <span>History</span>
              </button>
              <button
                type="button"
                onClick={startNewChat}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  backgroundColor: '#e9e2fb',
                  color: '#1b1724',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '9px 13px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <Plus size={14} strokeWidth={2.5} />
                <span>New</span>
              </button>
            </div>
          </div>

          {/* Persistent Chat History Drawer */}
          {showHistory && (
            <div
              onClick={() => setShowHistory(false)}
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.42)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: '100%',
                  maxWidth: '480px',
                  maxHeight: '72vh',
                  backgroundColor: '#faf7f1',
                  borderTopLeftRadius: '24px',
                  borderTopRightRadius: '24px',
                  padding: '16px 18px calc(22px + env(safe-area-inset-bottom, 0px))',
                  display: 'flex',
                  flexDirection: 'column',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontSize: '16px', fontWeight: 800, color: '#161616' }}>
                    Chat History ({sessions.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowHistory(false)}
                    style={{ background: '#efeae0', border: 'none', borderRadius: '999px', width: '30px', height: '30px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <X size={16} />
                  </button>
                </div>

                {sessions.length === 0 ? (
                  <div style={{ padding: '24px 12px', textAlign: 'center', fontSize: '13.5px', color: '#6e6a62' }}>
                    No past chats yet. Your conversations will automatically save here.
                  </div>
                ) : (
                  <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {sessions.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => openSession(s)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          backgroundColor: s.id === activeSessionId ? '#e9e2fb' : '#ffffff',
                          border: s.id === activeSessionId ? '1px solid #c9bbf4' : '1px solid #e6e0d5',
                          borderRadius: '14px',
                          padding: '12px 13px',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#161616', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {s.title}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#6e6a62', marginTop: '2px' }}>
                            {s.messages?.length || 0} messages · {new Date(s.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label="Delete chat"
                          onClick={(e) => deleteSession(s.id, e)}
                          style={{ background: 'none', border: 'none', color: '#78716c', padding: '6px', cursor: 'pointer', display: 'flex' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Context Bar — shows active source & opens Attach Document picker */}
          <button
            type="button"
            onClick={async () => {
              setShowAttachSheet(true);
              try {
                const list = await documentService.getAll();
                if (Array.isArray(list)) setVaultDocs(list);
              } catch {
                // keep cached docs
              }
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#faf7f1',
              border: '1px solid #e6e0d5',
              borderRadius: '16px',
              padding: '12px 15px',
              marginBottom: '18px',
              cursor: 'pointer',
              color: '#3c3647',
              fontSize: '13.5px',
              fontWeight: 600,
              fontFamily: 'var(--font-sans)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <Lock size={15} color="#5e5769" />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Using: {attachedDoc ? attachedDoc.title : 'Clinical Vault Records'}
              </span>
            </span>
            <ChevronRight size={16} color="#5e5769" />
          </button>

          {/* Chat Thread */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '12px' }}>
            {chatMessages.length === 0 ? (
              <>
                {/* Prompt preview bubble (yellow speech bubble like reference) */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{ position: 'relative', maxWidth: '80%' }}>
                    <div
                      style={{
                        backgroundColor: '#f7e576',
                        color: '#161616',
                        borderRadius: '20px',
                        padding: '13px 17px',
                        fontSize: '14.5px',
                        fontWeight: 600,
                        lineHeight: 1.35,
                      }}
                    >
                      What should I ask about my health records?
                    </div>
                    <div
                      style={{
                        position: 'absolute',
                        right: '14px',
                        bottom: '-7px',
                        width: 0,
                        height: 0,
                        borderLeft: '8px solid transparent',
                        borderRight: '4px solid transparent',
                        borderTop: '9px solid #f7e576',
                      }}
                    />
                  </div>
                </div>

                {/* Lavender Vault AI Card with Live Animated AI Mascot */}
                <div
                  style={{
                    backgroundColor: '#e6dffd',
                    borderRadius: '24px',
                    padding: '18px',
                    color: '#1b1724',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '11px', marginBottom: '12px' }}>
                    <AiMascot
                      size={44}
                      state={chatLoading ? 'thinking' : inputMsg.trim() ? 'typing' : 'idle'}
                    />
                    <div>
                      <span style={{ fontSize: '15.5px', fontWeight: 700, color: '#2b2438', display: 'block', lineHeight: 1.15 }}>Vault AI</span>
                      <span style={{ fontSize: '11.5px', color: '#5f5475' }}>
                        {chatLoading ? 'Thinking...' : inputMsg.trim() ? 'Listening...' : 'Ready to help'}
                      </span>
                    </div>
                  </div>

                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14.5px', lineHeight: 1.5, margin: '0 0 8px', color: '#1b1724' }}>
                    I can summarize your vaulted records and prepare you for visits:
                  </p>
                  <ul style={{ margin: '0 0 14px', paddingLeft: '18px', fontSize: '14px', lineHeight: 1.55, color: '#2b2438' }}>
                    <li>Explain lab panels and biomarkers</li>
                    <li>Check medications and visit checklists</li>
                  </ul>

                  <button
                    type="button"
                    onClick={() => setProvenanceOpen(true)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: '#f6f3fe',
                      border: '1px solid #dbd1f6',
                      borderRadius: '14px',
                      padding: '11px 14px',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: '#2b2438',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={15} />
                      <span>Source: Clinical Vault Records</span>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              </>
            ) : (
              chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  {msg.role === 'user' ? (
                    <div style={{ position: 'relative', maxWidth: '82%' }}>
                      <div
                        style={{
                          backgroundColor: '#f7e576',
                          color: '#161616',
                          borderRadius: '20px',
                          padding: '12px 16px',
                          fontSize: '14px',
                          fontWeight: 600,
                          lineHeight: 1.4,
                        }}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        maxWidth: '94%',
                        backgroundColor: '#e6dffd',
                        color: '#1b1724',
                        borderRadius: '22px',
                        padding: '16px',
                        fontSize: '14px',
                        lineHeight: 1.55,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: 700, fontSize: '13.5px', color: '#2b2438' }}>
                        <AiMascot size={28} state="happy" /> Vault AI
                      </div>
                      <MarkdownMessage content={msg.content} />
                    </div>
                  )}
                </div>
              ))
            )}

            {chatLoading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#e6dffd', borderRadius: '18px', padding: '12px 15px', fontSize: '13.5px', color: '#3c3647', fontWeight: 600 }}>
                <AiMascot size={34} state="thinking" />
                <span>Synthesizing your clinical records...</span>
              </div>
            )}

            <p style={{ fontFamily: 'var(--font-sans)', textAlign: 'center', fontSize: '11.5px', color: '#6e6a62', margin: '4px 0 0' }}>
              AI can make mistakes. Not medical advice.
            </p>
          </div>

          {/* Suggestion Chips (shown only before first message) */}
          {chatMessages.length === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '14px', marginBottom: '12px' }}>
              {['Help me make a checklist', 'Find my insurance card'].map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => sendPrompt(p)}
                  style={{
                    alignSelf: 'flex-start',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    backgroundColor: '#faf7f1',
                    border: '1px solid #e6e0d5',
                    borderRadius: '999px',
                    padding: '8px 15px',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#2b2438',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  <Sparkles size={13} color="#5e5769" />
                  <span>{p}</span>
                </button>
              ))}
            </div>
          )}

          {/* Fixed Bottom Input Bar + Disclaimer */}
          <div
            style={{
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 'calc(80px + env(safe-area-inset-bottom, 0px))',
              zIndex: 90,
              padding: '8px 16px 6px',
              background: 'transparent',
              boxSizing: 'border-box',
            }}
          >

            {/* Attached Document Chip */}
            {attachedDoc && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: '#e9e2fb',
                    color: '#2b2438',
                    borderRadius: '999px',
                    padding: '5px 10px',
                    fontSize: '12px',
                    fontWeight: 700,
                    maxWidth: '100%',
                  }}
                >
                  <FileText size={12} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '220px' }}>
                    {attachedDoc.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachedDoc(null)}
                    aria-label="Remove attached document"
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#2b2438', display: 'flex' }}
                  >
                    <X size={13} />
                  </button>
                </span>
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt(inputMsg);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#faf7f1',
                border: '1px solid #e2dcd0',
                borderRadius: '26px',
                padding: '7px 7px 7px 14px',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.06)',
              }}
            >
              <button
                type="button"
                onClick={async () => {
                  setShowAttachSheet(true);
                  try {
                    const list = await documentService.getAll();
                    if (Array.isArray(list)) setVaultDocs(list);
                  } catch {
                    // keep cached docs
                  }
                }}
                aria-label="Attach uploaded document"
                style={{ background: 'none', border: 'none', padding: '4px', color: attachedDoc ? '#5b21b6' : '#6e6a62', cursor: 'pointer', display: 'flex' }}
              >
                <Paperclip size={18} />
              </button>
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="Ask about your records"
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: '14.5px',
                  color: '#161616',
                  backgroundColor: 'transparent',
                  minWidth: 0,
                  fontFamily: 'var(--font-sans)',
                }}
              />
              <button
                type="submit"
                disabled={chatLoading || !inputMsg.trim()}
                aria-label="Send message"
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '14px',
                  border: 'none',
                  backgroundColor: '#221d2b',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  opacity: chatLoading || !inputMsg.trim() ? 0.55 : 1,
                  flexShrink: 0,
                }}
              >
                <ArrowUp size={18} />
              </button>
            </form>
          </div>

          {/* Attach Uploaded Document Sheet (rendered outside composer stacking context) */}
          {showAttachSheet && (
            <div
              onClick={() => setShowAttachSheet(false)}
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.45)',
                zIndex: 10000,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: '100%',
                  maxWidth: '480px',
                  maxHeight: '72vh',
                  backgroundColor: '#faf7f1',
                  borderTopLeftRadius: '24px',
                  borderTopRightRadius: '24px',
                  padding: '16px 18px calc(28px + env(safe-area-inset-bottom, 0px))',
                  display: 'flex',
                  flexDirection: 'column',
                  fontFamily: 'var(--font-sans)',
                  boxShadow: '0 -12px 32px rgba(0,0,0,0.18)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontSize: '16px', fontWeight: 800, color: '#161616' }}>
                    Attach a Document
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAttachSheet(false)}
                    style={{ background: '#efeae0', border: 'none', borderRadius: '999px', width: '30px', height: '30px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <X size={16} />
                  </button>
                </div>
                {vaultDocs.length === 0 ? (
                  <div style={{ padding: '24px 12px', textAlign: 'center', fontSize: '13.5px', color: '#6e6a62' }}>
                    No uploaded documents yet. Upload a file in Vault to attach it here.
                  </div>
                ) : (
                  <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {vaultDocs.map((d) => {
                      const selected = attachedDoc?._id === d._id;
                      return (
                        <button
                          key={d._id}
                          type="button"
                          onClick={() => {
                            setAttachedDoc(d);
                            setShowAttachSheet(false);
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px',
                            backgroundColor: selected ? '#e9e2fb' : '#ffffff',
                            border: selected ? '1px solid #c9bbf4' : '1px solid #e6e0d5',
                            borderRadius: '14px',
                            padding: '12px 13px',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#161616', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {d.title}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#6e6a62', marginTop: '2px' }}>
                              {d.documentType}
                            </div>
                          </div>
                          <FileText size={16} color={selected ? '#5b21b6' : '#6e6a62'} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= DESKTOP ASK AI VIEW (> 768px) ================= */}
      <div className="desktop-only-view">
        <main className="vault-main-pad" style={{ maxWidth: '1080px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
          {activeTab === 'ask' && (
            <div style={{ maxWidth: '780px', margin: '0 auto', paddingTop: chatMessages.length > 0 ? '4px' : '28px' }}>
              {/* Centered Orb + Greeting (matches reference layout in MediSage botanical palette) */}
              {chatMessages.length === 0 ? (
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                  <div
                    style={{
                      width: '74px',
                      height: '74px',
                      borderRadius: '50%',
                      margin: '0 auto 18px',
                      background: 'radial-gradient(circle at 35% 30%, #d8f3dc 0%, #74c69d 42%, #2d6a4f 78%, #0f3e17 100%)',
                      boxShadow: '0 0 34px rgba(45, 106, 79, 0.35), inset 0 0 16px rgba(255, 255, 255, 0.55)',
                      animation: 'orbPulse 4s ease-in-out infinite',
                    }}
                  />
                  <div style={{ fontSize: '24px', fontWeight: 500, color: '#3b7a4c', marginBottom: '4px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    Hello, {firstName}
                  </div>
                  <h1
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 'clamp(26px, 5vw, 36px)',
                      fontWeight: 400,
                      color: '#0f3e17',
                      margin: 0,
                      lineHeight: 1.2,
                    }}
                  >
                    How can I assist you today?
                  </h1>
                </div>
              ) : (
                /* Active Conversation Stream */
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#5b7561', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      MediSage Clinical AI
                    </span>
                    <button
                      type="button"
                      onClick={() => setChatMessages([])}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #d5e3d7',
                        borderRadius: '8px',
                        padding: '5px 10px',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#0f3e17',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <RotateCcw size={12} />
                      <span>New Chat</span>
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
                    {chatMessages.map((msg, i) => {
                      const isAssistant = msg.role === 'assistant';
                      return (
                        <div
                          key={i}
                          style={{
                            alignSelf: isAssistant ? 'flex-start' : 'flex-end',
                            maxWidth: '86%',
                            backgroundColor: isAssistant ? '#ffffff' : '#0f3e17',
                            color: isAssistant ? '#1e3523' : '#ffffff',
                            border: isAssistant ? '1px solid #dce8df' : 'none',
                            padding: '14px 18px',
                            borderRadius: '16px',
                            fontSize: '13.5px',
                            lineHeight: 1.6,
                            whiteSpace: 'pre-wrap',
                            boxShadow: isAssistant ? '0 2px 8px rgba(15, 62, 23, 0.04)' : 'none',
                          }}
                        >
                          {isAssistant && (
                            <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#2d6a38', textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.04em' }}>
                              MediSage AI
                            </div>
                          )}
                          {msg.role === 'user' ? msg.content : <MarkdownMessage content={msg.content} />}
                        </div>
                      );
                    })}
                    {chatLoading && (
                      <div style={{ alignSelf: 'flex-start', backgroundColor: '#ffffff', border: '1px solid #dce8df', color: '#5b7561', padding: '12px 16px', borderRadius: '14px', fontSize: '13px' }}>
                        Analyzing your clinical vault...
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Prompt Composer Box (matching reference card) */}
              <form
                onSubmit={handleSendChat}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #dce8df',
                  borderRadius: '20px',
                  boxShadow: '0 8px 28px rgba(15, 62, 23, 0.06)',
                  overflow: 'hidden',
                  marginBottom: '18px',
                }}
              >
                <div style={{ padding: '16px 18px 12px' }}>
                  <textarea
                    rows={2}
                    value={inputMsg}
                    onChange={(e) => setInputMsg(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask me anything about your labs, prescriptions, or symptoms..."
                    style={{
                      width: '100%',
                      border: 'none',
                      outline: 'none',
                      resize: 'none',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontSize: '14px',
                      color: '#0f3e17',
                      backgroundColor: 'transparent',
                      boxSizing: 'border-box',
                    }}
                  />

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => setDeeperResearch(!deeperResearch)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 12px',
                          borderRadius: '10px',
                          border: deeperResearch ? '1.5px solid #0f3e17' : '1px solid #d5e3d7',
                          backgroundColor: deeperResearch ? '#eaf4ec' : '#ffffff',
                          color: '#0f3e17',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <Sparkles size={13} />
                        <span>Deeper Research</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setProvenanceOpen(true)}
                        title="Inspect Document Provenance"
                        style={{
                          backgroundColor: '#f5f8f5',
                          border: '1px solid #e1ebe2',
                          borderRadius: '9px',
                          padding: '6px 9px',
                          color: '#355e3e',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                      >
                        <FileText size={14} />
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={chatLoading || !inputMsg.trim()}
                      title="Send message"
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: 'none',
                        backgroundColor: inputMsg.trim() ? '#0f3e17' : '#cfe0d2',
                        color: '#ffffff',
                        cursor: inputMsg.trim() ? 'pointer' : 'default',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'background-color 0.15s',
                      }}
                    >
                      <ArrowUp size={17} />
                    </button>
                  </div>
                </div>

                {/* Bottom Composer Strip (Saved prompts + Attach file) */}
                <div
                  style={{
                    backgroundColor: '#f6faf7',
                    borderTop: '1px solid #e6eee7',
                    padding: '9px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setShowSavedPrompts(!showSavedPrompts)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#0f3e17',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: 0,
                    }}
                  >
                    <Sparkles size={13} color="#2d6a38" />
                    <span>Saved prompts</span>
                  </button>

                  <Link
                    to="/upload"
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #d5e3d7',
                      borderRadius: '8px',
                      padding: '4px 10px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#355e3e',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Paperclip size={12} />
                    <span>Attach file</span>
                  </Link>
                </div>
              </form>

              {showSavedPrompts && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                  {savedPrompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendPrompt(p)}
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #d5e3d7',
                        borderRadius: '999px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        color: '#0f3e17',
                        cursor: 'pointer',
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}

              {/* 3 Starter Action Cards (matching reference bottom 3 cards) */}
              {chatMessages.length === 0 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '14px',
                  }}
                >
                  {starterCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.title}
                        type="button"
                        onClick={() => sendPrompt(card.prompt)}
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e3ece4',
                          borderRadius: '16px',
                          padding: '18px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          boxShadow: '0 2px 8px rgba(15, 62, 23, 0.03)',
                          transition: 'border-color 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#0f3e17')}
                        onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e3ece4')}
                      >
                        <Icon size={17} color="#2d6a38" style={{ marginBottom: '12px' }} />
                        <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f3e17', marginBottom: '4px' }}>
                          {card.title}
                        </div>
                        <div style={{ fontSize: '12px', color: '#6b8270', lineHeight: 1.45 }}>
                          {card.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: '28px', fontSize: '12px', color: '#7a907f' }}>
                MediSage AI uses only your vaulted clinical records • Always confirm changes with your physician.
              </div>
            </div>
          )}

          {activeTab === 'synthesis' && (
            <div>
              <div
                className="card-rounded"
                style={{
                  backgroundColor: 'var(--color-keylime-wash)',
                  borderRadius: 'var(--radius-cards)',
                  padding: '24px',
                  marginBottom: '24px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                }}
              >
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-forest-ink)', fontWeight: 600, textTransform: 'uppercase' }}>
                    PATIENT PROFILE SYNTHESIZED
                  </div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 300, color: 'var(--color-forest-ink)', marginTop: '2px' }}>
                    {user?.name || 'Patient'} · Blood Group {user?.bloodGroup || 'Not specified'}
                  </div>
                  {Array.isArray(user?.chronicConditions) && user.chronicConditions.length > 0 && (
                    <div style={{ display: 'flex', gap: '7px', marginTop: '7px', flexWrap: 'wrap' }}>
                      {user.chronicConditions.map((c, idx) => (
                        <PillBadge key={idx} variant="cream" className="pill-badge-sm">
                          {c}
                        </PillBadge>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setProvenanceOpen(true)}
                    style={{
                      backgroundColor: '#0f3e17',
                      color: '#ffffff',
                      border: 'none',
                      padding: '10px 18px',
                      borderRadius: 'var(--radius-badges)',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                    }}
                  >
                    <Search size={14} />
                    <span>View Provenance</span>
                  </button>
                  <button
                    type="button"
                    onClick={loadAnalysis}
                    style={{
                      backgroundColor: 'var(--color-cream-paper)',
                      color: 'var(--color-forest-ink)',
                      border: '1px solid rgba(15, 62, 23, 0.15)',
                      padding: '10px 18px',
                      borderRadius: 'var(--radius-badges)',
                      fontSize: '13px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <RefreshCw size={14} />
                    <span>Re-run Analysis</span>
                  </button>
                </div>
              </div>

              <div className="card-rounded" style={{ backgroundColor: '#ffffff', border: '1px solid #e3ece4', borderRadius: '18px', padding: '28px' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', fontWeight: 400, color: '#0f3e17', marginTop: 0 }}>
                  Longitudinal Health Synthesis
                </h2>
                {loading ? (
                  <p style={{ color: '#5b7561' }}>Synthesizing your vaulted clinical records...</p>
                ) : (
                  <div style={{ fontSize: '14px', lineHeight: 1.7, color: '#1e3523', whiteSpace: 'pre-wrap' }}>
                    {insights?.analysis || 'Upload clinical records to generate a longitudinal health synthesis.'}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'biomarkers' && (
            <div>
              <BiomarkerTrajectoryDashboard />
              <DrugSafetyGuard />
            </div>
          )}

          <DocumentProvenanceViewer isOpen={provenanceOpen} onClose={() => setProvenanceOpen(false)} />
        </main>
      </div>

      <div className="mobile-app-view">
        <DocumentProvenanceViewer isOpen={provenanceOpen} onClose={() => setProvenanceOpen(false)} />
      </div>

      <style>{`
        @keyframes orbPulse {
          0%, 100% { transform: scale(1); opacity: 0.95; }
          50% { transform: scale(1.06); opacity: 1; }
        }
      `}</style>
    </VaultLayout>
  );
};
