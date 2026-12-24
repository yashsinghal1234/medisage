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
        <main className="vault-main-pad" style={{ maxWidth: '1220px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
          {activeTab === 'ask' && (
            <div>
              {/* Header: Eyebrow + Title + History & Lavender + New chat */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#6e6a62', textTransform: 'uppercase', marginBottom: '2px' }}>
                    MEDICAL VAULT
                  </div>
                  <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '40px', fontWeight: 800, color: '#161616', margin: 0, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
                    Ask AI
                  </h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setShowHistory(true)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#faf7f1',
                      border: '1px solid #e6e0d5',
                      color: '#1b1724',
                      borderRadius: '999px',
                      padding: '10px 16px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <History size={15} />
                    <span>History</span>
                  </button>
                  <button
                    type="button"
                    onClick={startNewChat}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#e9e2fb',
                      border: 'none',
                      color: '#1b1724',
                      borderRadius: '999px',
                      padding: '10px 18px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Plus size={15} strokeWidth={2.5} />
                    <span>New chat</span>
                  </button>
                </div>
              </div>

              {/* 2-Column Layout: Conversation Card + Right Context Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.65fr 0.85fr', gap: '20px', alignItems: 'start' }}>
                {/* LEFT: Rounded White Conversation Card */}
                <section
                  style={{
                    backgroundColor: '#fcfaf6',
                    border: '1px solid #eae4d9',
                    borderRadius: '26px',
                    padding: '22px 24px 20px',
                    minHeight: '560px',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
                  }}
                >
                  {/* Card Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #eee8dd', marginBottom: '18px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 700, color: '#161616' }}>Conversation</span>
                    <button
                      type="button"
                      onClick={async () => {
                        setShowAttachSheet(true);
                        try {
                          const list = await documentService.getAll();
                          if (Array.isArray(list)) setVaultDocs(list);
                        } catch {}
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        backgroundColor: '#efeafd',
                        border: 'none',
                        borderRadius: '999px',
                        padding: '6px 13px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        color: '#2b2438',
                        cursor: 'pointer',
                      }}
                    >
                      <Lock size={12} />
                      <span>Using: {attachedDoc ? attachedDoc.title : 'Clinical Vault'}</span>
                    </button>
                  </div>

                  {/* Messages */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px', overflowY: 'auto' }}>
                    {chatMessages.length === 0 ? (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <div style={{ backgroundColor: '#f7e576', color: '#161616', borderRadius: '18px', padding: '12px 16px', fontSize: '14.5px', fontWeight: 600, maxWidth: '75%' }}>
                            What should I ask about my health records?
                          </div>
                        </div>
                        <div style={{ backgroundColor: '#e6dffd', borderRadius: '22px', padding: '18px 20px', maxWidth: '86%' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <AiMascot size={40} state={chatLoading ? 'thinking' : inputMsg.trim() ? 'typing' : 'idle'} />
                            <div>
                              <div style={{ fontSize: '15px', fontWeight: 700, color: '#2b2438' }}>Vault AI</div>
                              <div style={{ fontSize: '11.5px', color: '#5f5475' }}>Ready to help</div>
                            </div>
                          </div>
                          <p style={{ fontSize: '14px', color: '#1b1724', margin: '0 0 8px', lineHeight: 1.5 }}>
                            I can read your uploaded documents and help you prepare for visits:
                          </p>
                          <ul style={{ margin: '0 0 12px', paddingLeft: '18px', fontSize: '13.5px', color: '#2b2438', lineHeight: 1.55 }}>
                            <li>Summarize PDFs, lab reports, and prescriptions</li>
                            <li>Answer specific questions from attached files</li>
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
                              borderRadius: '12px',
                              padding: '10px 14px',
                              fontSize: '13px',
                              fontWeight: 600,
                              color: '#2b2438',
                              cursor: 'pointer',
                            }}
                          >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                              <FileText size={14} />
                              <span>Source: {attachedDoc ? attachedDoc.title : 'Clinical Vault Records'}</span>
                            </span>
                            <ChevronRight size={15} />
                          </button>
                        </div>
                      </>
                    ) : (
                      chatMessages.map((msg, i) => (
                        msg.role === 'user' ? (
                          <div key={i} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <div style={{ backgroundColor: '#f7e576', color: '#161616', borderRadius: '18px', padding: '11px 16px', fontSize: '14px', fontWeight: 600, maxWidth: '78%' }}>
                              {msg.content}
                            </div>
                          </div>
                        ) : (
                          <div key={i} style={{ backgroundColor: '#e6dffd', borderRadius: '22px', padding: '16px 18px', maxWidth: '88%' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '8px' }}>
                              <AiMascot size={32} state="idle" />
                              <span style={{ fontSize: '14px', fontWeight: 700, color: '#2b2438' }}>Vault AI</span>
                            </div>
                            <MarkdownMessage content={msg.content} />
                          </div>
                        )
                      ))
                    )}

                    {chatLoading && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#e6dffd', borderRadius: '18px', padding: '12px 16px', maxWidth: '320px', fontSize: '13.5px', fontWeight: 600, color: '#2b2438' }}>
                        <AiMascot size={32} state="thinking" />
                        <span>Thinking...</span>
                      </div>
                    )}
                  </div>

                  {/* Input Bar */}
                  <form
                    onSubmit={handleSendChat}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      backgroundColor: '#faf7f1',
                      border: '1px solid #e2dcd0',
                      borderRadius: '24px',
                      padding: '8px 8px 8px 16px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={async () => {
                        setShowAttachSheet(true);
                        try {
                          const list = await documentService.getAll();
                          if (Array.isArray(list)) setVaultDocs(list);
                        } catch {}
                      }}
                      aria-label="Attach uploaded document"
                      style={{ background: 'none', border: 'none', color: attachedDoc ? '#5b21b6' : '#6e6a62', cursor: 'pointer', display: 'flex', padding: '4px' }}
                    >
                      <Paperclip size={18} />
                    </button>
                    <input
                      type="text"
                      value={inputMsg}
                      onChange={(e) => setInputMsg(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Ask about your records"
                      style={{ flex: 1, border: 'none', outline: 'none', backgroundColor: 'transparent', fontSize: '14.5px', color: '#161616' }}
                    />
                    <button
                      type="submit"
                      disabled={chatLoading || !inputMsg.trim()}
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
                      }}
                    >
                      <ArrowUp size={18} />
                    </button>
                  </form>
                  <div style={{ fontSize: '11.5px', color: '#6e6a62', marginTop: '8px' }}>
                    AI can make mistakes. Not medical advice.
                  </div>
                </section>

                {/* RIGHT: Stacked Context Cards */}
                <aside style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ backgroundColor: '#fcfaf6', border: '1px solid #eae4d9', borderRadius: '22px', padding: '18px' }}>
                    <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#161616', marginBottom: '12px' }}>
                      Document in use
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        setShowAttachSheet(true);
                        try {
                          const list = await documentService.getAll();
                          if (Array.isArray(list)) setVaultDocs(list);
                        } catch {}
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: '#efeafd',
                        border: 'none',
                        borderRadius: '14px',
                        padding: '12px 14px',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#2b2438',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <FileText size={15} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {attachedDoc ? attachedDoc.title : 'All Vault Records'}
                      </span>
                    </button>
                  </div>

                  <div style={{ backgroundColor: '#fcfaf6', border: '1px solid #eae4d9', borderRadius: '22px', padding: '18px' }}>
                    <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#161616', marginBottom: '12px' }}>
                      Suggested follow-ups
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {['Help me make a checklist', 'Find my insurance card', 'Summarize my latest report'].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => sendPrompt(p)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: '#f6f3fe',
                            border: '1px solid #e5dcf9',
                            borderRadius: '14px',
                            padding: '10px 13px',
                            fontSize: '13px',
                            fontWeight: 600,
                            color: '#2b2438',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <Sparkles size={13} color="#5e5769" />
                          <span>{p}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </aside>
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
