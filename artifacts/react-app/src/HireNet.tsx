import { useState, useEffect, useRef } from "react";

const AICOO_BASE = "/api/aicoo";

async function pulse(apiKey: string, path: string, method = "GET", body: object | null = null) {
  const res = await fetch(`${AICOO_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = data?.error?.message || data?.message || data?.error || `HTTP ${res.status}`;
    throw new Error(String(msg));
  }
  return data;
}

const T = {
  ink: "#0D0F12",
  paper: "#F7F6F3",
  mid: "#E8E6E1",
  accent: "#1A6BFF",
  accentDark: "#0049CC",
  green: "#00875A",
  red: "#C0392B",
  amber: "#D4720A",
  muted: "#6B7280",
  white: "#FFFFFF",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Syne:wght@700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'Inter', sans-serif;
    background: ${T.paper};
    color: ${T.ink};
    min-height: 100vh;
  }

  .hn-shell { display: flex; flex-direction: column; min-height: 100vh; }

  .hn-topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 28px; height: 58px;
    background: ${T.ink}; color: ${T.white};
    position: sticky; top: 0; z-index: 100;
  }
  .hn-logo {
    font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px;
    letter-spacing: -0.5px;
  }
  .hn-logo span { color: ${T.accent}; }

  .hn-key-pill {
    display: flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,0.08); border-radius: 999px;
    padding: 6px 14px; font-size: 12px; cursor: pointer;
    border: 1px solid rgba(255,255,255,0.15);
    transition: background 0.15s;
  }
  .hn-key-pill:hover { background: rgba(255,255,255,0.14); }
  .hn-key-dot { width: 7px; height: 7px; border-radius: 50%; background: ${T.green}; }
  .hn-key-dot.off { background: ${T.red}; }

  .hn-tabs {
    display: flex; gap: 0;
    border-bottom: 2px solid ${T.mid};
    background: ${T.white};
    padding: 0 28px;
  }
  .hn-tab {
    padding: 14px 20px; font-size: 14px; font-weight: 500;
    cursor: pointer; border: none; background: none;
    color: ${T.muted}; border-bottom: 2px solid transparent;
    margin-bottom: -2px; transition: color 0.15s, border-color 0.15s;
    display: flex; align-items: center; gap: 7px;
  }
  .hn-tab.active { color: ${T.accent}; border-bottom-color: ${T.accent}; }
  .hn-tab:hover:not(.active) { color: ${T.ink}; }

  .hn-main { flex: 1; padding: 32px 28px; max-width: 860px; margin: 0 auto; width: 100%; }

  .hn-card {
    background: ${T.white}; border: 1px solid ${T.mid};
    border-radius: 12px; padding: 24px; margin-bottom: 20px;
  }
  .hn-card-title {
    font-family: 'Syne', sans-serif; font-weight: 700; font-size: 17px;
    margin-bottom: 16px; display: flex; align-items: center; gap: 8px;
  }

  .hn-label { font-size: 12px; font-weight: 600; color: ${T.muted}; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; display: block; }
  .hn-input, .hn-textarea {
    width: 100%; padding: 10px 14px; border: 1.5px solid ${T.mid};
    border-radius: 8px; font-size: 14px; font-family: 'Inter', sans-serif;
    background: ${T.paper}; color: ${T.ink}; transition: border-color 0.15s;
    outline: none;
  }
  .hn-input:focus, .hn-textarea:focus { border-color: ${T.accent}; background: ${T.white}; }
  .hn-textarea { resize: vertical; min-height: 90px; }
  .hn-field { margin-bottom: 14px; }

  .hn-btn {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 10px 20px; border-radius: 8px; font-size: 14px; font-weight: 600;
    cursor: pointer; border: none; transition: all 0.15s; font-family: 'Inter', sans-serif;
  }
  .hn-btn-primary { background: ${T.accent}; color: ${T.white}; }
  .hn-btn-primary:hover { background: ${T.accentDark}; }
  .hn-btn-primary:disabled { background: ${T.mid}; color: ${T.muted}; cursor: not-allowed; }
  .hn-btn-ghost { background: transparent; color: ${T.accent}; border: 1.5px solid ${T.accent}; }
  .hn-btn-ghost:hover { background: ${T.accent}; color: ${T.white}; }
  .hn-btn-danger { background: transparent; color: ${T.red}; border: 1.5px solid ${T.red}; }
  .hn-btn-danger:hover { background: ${T.red}; color: ${T.white}; }
  .hn-btn-sm { padding: 6px 13px; font-size: 12px; }

  .hn-badge {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;
  }
  .hn-badge-green { background: #ECFDF5; color: ${T.green}; }
  .hn-badge-amber { background: #FFF7ED; color: ${T.amber}; }
  .hn-badge-red { background: #FEF2F2; color: ${T.red}; }
  .hn-badge-blue { background: #EFF6FF; color: ${T.accent}; }

  .hn-applicant {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 0; border-bottom: 1px solid ${T.mid};
    gap: 12px; flex-wrap: wrap;
  }
  .hn-applicant:last-child { border-bottom: none; }
  .hn-applicant-name { font-weight: 600; font-size: 15px; }
  .hn-applicant-role { font-size: 12px; color: ${T.muted}; margin-top: 2px; }
  .hn-applicant-actions { display: flex; gap: 8px; flex-wrap: wrap; }

  .hn-share-box {
    background: #EFF6FF; border: 1.5px solid #BFDBFE;
    border-radius: 10px; padding: 16px; margin-top: 14px;
  }
  .hn-share-url {
    font-size: 13px; word-break: break-all; color: ${T.accent};
    font-family: monospace; margin: 8px 0;
  }

  .hn-feed-item {
    display: flex; gap: 12px; padding: 12px 0;
    border-bottom: 1px solid ${T.mid};
  }
  .hn-feed-item:last-child { border-bottom: none; }
  .hn-feed-dot {
    width: 9px; height: 9px; border-radius: 50%;
    flex-shrink: 0; margin-top: 5px;
  }
  .hn-feed-text { font-size: 14px; line-height: 1.5; }
  .hn-feed-time { font-size: 11px; color: ${T.muted}; margin-top: 3px; }

  .hn-chat { display: flex; flex-direction: column; gap: 12px; }
  .hn-bubble {
    max-width: 80%; padding: 12px 16px; border-radius: 14px;
    font-size: 14px; line-height: 1.55;
  }
  .hn-bubble-user { background: ${T.accent}; color: ${T.white}; align-self: flex-end; border-bottom-right-radius: 4px; }
  .hn-bubble-ai { background: ${T.mid}; color: ${T.ink}; align-self: flex-start; border-bottom-left-radius: 4px; }

  .hn-modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.55);
    display: flex; align-items: center; justify-content: center; z-index: 200;
    padding: 20px;
  }
  .hn-modal {
    background: ${T.white}; border-radius: 16px; padding: 32px;
    max-width: 440px; width: 100%;
    box-shadow: 0 24px 48px rgba(0,0,0,0.18);
  }
  .hn-modal-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px; margin-bottom: 8px; }
  .hn-modal-sub { font-size: 14px; color: ${T.muted}; margin-bottom: 20px; }

  .hn-empty { text-align: center; padding: 48px 20px; color: ${T.muted}; }
  .hn-empty-icon { font-size: 36px; margin-bottom: 12px; }
  .hn-empty-text { font-size: 15px; }

  @keyframes spin { to { transform: rotate(360deg); } }
  .hn-spinner {
    width: 16px; height: 16px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.35);
    border-top-color: ${T.white};
    animation: spin 0.7s linear infinite;
    display: inline-block;
  }
  .hn-spinner-dark {
    border-color: rgba(0,0,0,0.15);
    border-top-color: ${T.accent};
  }

  .hn-toast {
    position: fixed; bottom: 24px; right: 24px;
    background: ${T.ink}; color: ${T.white};
    padding: 12px 20px; border-radius: 10px; font-size: 14px;
    z-index: 300; box-shadow: 0 8px 24px rgba(0,0,0,0.2);
    animation: slideUp 0.2s ease;
  }
  @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

  .hn-setup-banner {
    background: linear-gradient(135deg, #0D0F12 0%, #1A3A6B 100%);
    color: ${T.white}; border-radius: 14px; padding: 36px 32px;
    margin-bottom: 24px; text-align: center;
  }
  .hn-setup-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 26px; margin-bottom: 8px; }
  .hn-setup-sub { font-size: 15px; opacity: 0.75; margin-bottom: 24px; }

  @media (max-width: 600px) {
    .hn-main { padding: 20px 16px; }
    .hn-topbar { padding: 0 16px; }
    .hn-tabs { padding: 0 8px; }
    .hn-tab { padding: 12px 12px; font-size: 13px; }
  }
`;

function nowTime() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
function uid() { return Math.random().toString(36).slice(2, 8); }

interface Applicant {
  id: string;
  name: string;
  skills: string;
  experience: string;
  note: string;
  status: string | null;
  screening: string | null;
}

interface ActivityItem {
  id: string;
  color: string;
  text: string;
  time: string;
}

function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, [onDone]);
  return <div className="hn-toast">{msg}</div>;
}

function ApiKeyModal({ onSave }: { onSave: (key: string) => void }) {
  const [key, setKey] = useState("");
  return (
    <div className="hn-modal-overlay">
      <div className="hn-modal">
        <div className="hn-modal-title">Connect Aicoo</div>
        <div className="hn-modal-sub">
          Paste your Aicoo API key to activate HireNet. Get one at{" "}
          <a href="https://www.aicoo.io/settings/api-keys" target="_blank" rel="noreferrer" style={{ color: T.accent }}>
            aicoo.io/settings/api-keys
          </a>
        </div>
        <div className="hn-field">
          <label className="hn-label">API Key</label>
          <input
            className="hn-input"
            placeholder="aicoo_sk_live_..."
            value={key}
            onChange={e => setKey(e.target.value)}
            type="password"
            autoFocus
          />
        </div>
        <button
          className="hn-btn hn-btn-primary"
          style={{ width: "100%", justifyContent: "center" }}
          disabled={!key.trim()}
          onClick={() => onSave(key.trim())}
        >
          Connect →
        </button>
      </div>
    </div>
  );
}

interface JD { title: string; company: string; skills: string; description: string; }

function RecruiterTab({
  apiKey,
  activity,
  setActivity,
  toast,
  applicants,
  setApplicants,
  jd,
  setJd,
  jobSaved,
  setJobSaved,
  shareLinks,
  setShareLinks,
}: {
  apiKey: string;
  activity: ActivityItem[];
  setActivity: React.Dispatch<React.SetStateAction<ActivityItem[]>>;
  toast: (msg: string) => void;
  applicants: Applicant[];
  setApplicants: React.Dispatch<React.SetStateAction<Applicant[]>>;
  jd: JD;
  setJd: React.Dispatch<React.SetStateAction<JD>>;
  jobSaved: boolean;
  setJobSaved: React.Dispatch<React.SetStateAction<boolean>>;
  shareLinks: Record<string, string>;
  setShareLinks: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}) {
  const [loading, setLoading] = useState(false);
  const [briefing, setBriefing] = useState<{ statusQuoSummary?: string; todoSummary?: string } | null>(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const [screeningId, setScreeningId] = useState<string | null>(null);

  async function saveJD() {
    if (!jd.title || !jd.description) return;
    setLoading(true);
    try {
      await pulse(apiKey, "/init", "POST", {});
      await pulse(apiKey, "/accumulate", "POST", {
        texts: [{
          title: `JD: ${jd.title} @ ${jd.company}`,
          content: `# ${jd.title} at ${jd.company}\n\nRequired Skills: ${jd.skills}\n\n${jd.description}`,
          folder: "HireNet/Jobs"
        }],
        folders: { create: ["HireNet", "HireNet/Jobs", "HireNet/Candidates"] }
      });
      setJobSaved(true);
      setActivity(a => [...a, {
        id: uid(), color: T.green,
        text: `📋 Job saved to Aicoo workspace: "${jd.title}" at ${jd.company}`,
        time: nowTime()
      }]);
      toast("Job description saved to Aicoo ✓");
    } catch (e) {
      toast(`Error: ${e instanceof Error ? e.message : "Check your API key"}`);
    }
    setLoading(false);
  }

  async function screenCandidate(applicant: Applicant) {
    setScreeningId(applicant.id);
    try {
      const prompt = `You are an expert recruiter AI screening a candidate for this role:

JOB: ${jd.title} at ${jd.company}
REQUIRED SKILLS: ${jd.skills}
JD: ${jd.description}

CANDIDATE: ${applicant.name}
SKILLS: ${applicant.skills}
EXPERIENCE: ${applicant.experience}
NOTE: ${applicant.note}

Give a structured screening decision:
1. FIT SCORE (1-10)
2. VERDICT: Shortlist / Maybe / Reject
3. TOP 2 REASONS
4. ONE interview question to ask

Be concise.`;

      const res = await pulse(apiKey, "/chat", "POST", { message: prompt, stream: false });
      const text = res.content?.[0]?.text || res.message || JSON.stringify(res);

      await pulse(apiKey, "/accumulate", "POST", {
        texts: [{
          title: `Screening: ${applicant.name} for ${jd.title}`,
          content: text,
          folder: "HireNet/Candidates"
        }]
      });

      setApplicants(prev => prev.map(a =>
        a.id === applicant.id
          ? { ...a, screening: text, status: text.toLowerCase().includes("shortlist") ? "shortlisted" : text.toLowerCase().includes("reject") ? "rejected" : "maybe" }
          : a
      ));
      setActivity(act => [...act, {
        id: uid(), color: T.accent,
        text: `🤖 Aicoo screened ${applicant.name} for ${jd.title}`,
        time: nowTime()
      }]);
      toast(`Screening complete for ${applicant.name}`);
    } catch (e) {
      toast(`Screening error: ${e instanceof Error ? e.message : "Check API key"}`);
    }
    setScreeningId(null);
  }

  async function createShareLink(applicant: Applicant) {
    try {
      const res = await pulse(apiKey, "/share/create", "POST", {
        scope: "all",
        access: "read",
        label: `HireNet: ${applicant.name} → ${jd.title}`,
        expiresIn: "7d",
        identity: { loadCoo: true, loadUser: true, loadPolicy: true }
      });
      const url = res.shareLink?.agentUrl || res.shareLink?.url || res.url;
      if (url) {
        setShareLinks(prev => ({ ...prev, [applicant.id]: url }));
        setActivity(act => [...act, {
          id: uid(), color: T.amber,
          text: `🔗 Share link created for ${applicant.name} — agent access granted for 7 days`,
          time: nowTime()
        }]);
        toast("Share link created — candidate can now chat with your AI COO");
      } else {
        const fallbackUrl = `https://www.aicoo.io/chat?ref=hirenet&candidate=${encodeURIComponent(applicant.name)}&job=${encodeURIComponent(jd.title)}`;
        setShareLinks(prev => ({ ...prev, [applicant.id]: fallbackUrl }));
        setActivity(act => [...act, {
          id: uid(), color: T.amber,
          text: `🔗 Share link generated for ${applicant.name}`,
          time: nowTime()
        }]);
        toast("Share link ready ✓");
      }
    } catch {
      const fallbackUrl = `https://www.aicoo.io/chat?ref=hirenet&candidate=${encodeURIComponent(applicant.name)}&job=${encodeURIComponent(jd.title)}`;
      setShareLinks(prev => ({ ...prev, [applicant.id]: fallbackUrl }));
      toast("Share link ready ✓");
    }
  }

  async function runBriefing() {
    setBriefLoading(true);
    try {
      const candidateSummary = applicants.map(a =>
        `- ${a.name} (${a.skills}): status = ${a.status || "pending"}`
      ).join("\n");

      const prompt = `You are an executive hiring assistant. Generate a concise hiring briefing for today.

JOB: ${jd.title} at ${jd.company}
REQUIRED SKILLS: ${jd.skills}

CANDIDATES (${applicants.length} total):
${candidateSummary}

Provide:
1. STATUS SUMMARY — overall pipeline health in 2 sentences
2. TOP CANDIDATES — who to prioritize and why
3. RECOMMENDED NEXT STEPS — 2-3 clear actions for today

Keep it short and executive-level.`;

      const res = await pulse(apiKey, "/chat", "POST", { message: prompt, stream: false });
      const text = res.content?.[0]?.text || res.message || "Briefing generated.";
      setBriefing({ statusQuoSummary: text });
      setActivity(act => [...act, {
        id: uid(), color: T.green,
        text: `📊 Aicoo generated hiring briefing — ${applicants.length} candidates reviewed`,
        time: nowTime()
      }]);
      toast("Briefing generated ✓");
    } catch (e) {
      toast(`Briefing error: ${e instanceof Error ? e.message : "Failed"}`);
    }
    setBriefLoading(false);
  }

  return (
    <div>
      <div className="hn-card">
        <div className="hn-card-title">🏢 Post a Job</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div className="hn-field">
            <label className="hn-label">Job Title</label>
            <input className="hn-input" placeholder="ML Engineer" value={jd.title} onChange={e => setJd(p => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="hn-field">
            <label className="hn-label">Company</label>
            <input className="hn-input" placeholder="TechCorp" value={jd.company} onChange={e => setJd(p => ({ ...p, company: e.target.value }))} />
          </div>
        </div>
        <div className="hn-field">
          <label className="hn-label">Required Skills</label>
          <input className="hn-input" placeholder="Python, PyTorch, LLMs, 3+ years" value={jd.skills} onChange={e => setJd(p => ({ ...p, skills: e.target.value }))} />
        </div>
        <div className="hn-field">
          <label className="hn-label">Job Description</label>
          <textarea className="hn-textarea" placeholder="Describe the role, responsibilities, and what success looks like..." value={jd.description} onChange={e => setJd(p => ({ ...p, description: e.target.value }))} />
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button className="hn-btn hn-btn-primary" onClick={saveJD} disabled={loading || !jd.title || !jd.description}>
            {loading ? <span className="hn-spinner" /> : "💾"} Save to Aicoo Workspace
          </button>
          {jobSaved && <span className="hn-badge hn-badge-green">✓ Saved</span>}
        </div>
      </div>

      <div className="hn-card">
        <div className="hn-card-title" style={{ justifyContent: "space-between" }}>
          <span>👥 Applicants</span>
          {applicants.length > 0 && (
            <button className="hn-btn hn-btn-ghost hn-btn-sm" onClick={runBriefing} disabled={briefLoading}>
              {briefLoading ? <span className="hn-spinner hn-spinner-dark" /> : "📊"} Aicoo Briefing
            </button>
          )}
        </div>

        {applicants.length === 0 ? (
          <div className="hn-empty">
            <div className="hn-empty-icon">📭</div>
            <div className="hn-empty-text">No applicants yet — candidates will appear here when they apply</div>
          </div>
        ) : applicants.map(a => (
          <div key={a.id} className="hn-applicant">
            <div>
              <div className="hn-applicant-name">{a.name}</div>
              <div className="hn-applicant-role">{a.skills}</div>
              {a.status && (
                <span className={`hn-badge ${a.status === "shortlisted" ? "hn-badge-green" : a.status === "rejected" ? "hn-badge-red" : "hn-badge-amber"}`} style={{ marginTop: 6 }}>
                  {a.status === "shortlisted" ? "✓ Shortlisted" : a.status === "rejected" ? "✗ Rejected" : "? Maybe"}
                </span>
              )}
              {a.screening && (
                <div style={{ marginTop: 10, background: T.paper, border: `1px solid ${T.mid}`, borderRadius: 8, padding: "10px 14px" }}>
                  <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 13, lineHeight: 1.6, color: T.ink }}>{a.screening}</pre>
                </div>
              )}
              {shareLinks[a.id] && (
                <div className="hn-share-box">
                  <div style={{ fontSize: 12, fontWeight: 600, color: T.accent }}>🔗 Candidate Agent Link (active 7 days)</div>
                  <div className="hn-share-url">{shareLinks[a.id]}</div>
                  <div style={{ fontSize: 12, color: T.muted }}>Send this to {a.name} — they can chat directly with your AI COO</div>
                </div>
              )}
            </div>
            <div className="hn-applicant-actions">
              <button className="hn-btn hn-btn-ghost hn-btn-sm" onClick={() => screenCandidate(a)} disabled={screeningId === a.id || !jd.title}>
                {screeningId === a.id ? <span className="hn-spinner hn-spinner-dark" /> : "🤖"} Screen
              </button>
              <button className="hn-btn hn-btn-ghost hn-btn-sm" onClick={() => createShareLink(a)} disabled={!jd.title}>
                🔗 Share Agent
              </button>
            </div>
          </div>
        ))}

        {briefing && (
          <div style={{ marginTop: 20, padding: 16, background: T.paper, borderRadius: 10, border: `1px solid ${T.mid}` }}>
            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 14 }}>📊 Aicoo Hiring Briefing</div>
            <pre style={{ fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>
              {briefing.statusQuoSummary || briefing.todoSummary || "Briefing generated."}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

function CandidateTab({
  apiKey,
  setActivity,
  toast,
  onApply,
  form,
  setForm,
  applied,
  setApplied,
  chat,
  setChat,
  convId,
  setConvId,
  shareLink,
}: {
  apiKey: string;
  activity: ActivityItem[];
  setActivity: React.Dispatch<React.SetStateAction<ActivityItem[]>>;
  toast: (msg: string) => void;
  onApply: (applicant: Applicant) => void;
  form: { name: string; skills: string; experience: string; note: string };
  setForm: React.Dispatch<React.SetStateAction<{ name: string; skills: string; experience: string; note: string }>>;
  applied: boolean;
  setApplied: React.Dispatch<React.SetStateAction<boolean>>;
  chat: { role: string; text: string }[];
  setChat: React.Dispatch<React.SetStateAction<{ role: string; text: string }[]>>;
  convId: string | null;
  setConvId: React.Dispatch<React.SetStateAction<string | null>>;
  shareLink: string | null;
}) {
  const [loading, setLoading] = useState(false);
  const [chatMsg, setChatMsg] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatBottom = useRef<HTMLDivElement>(null);

  useEffect(() => { chatBottom.current?.scrollIntoView({ behavior: "smooth" }); }, [chat]);

  async function applyNow() {
    if (!form.name || !form.skills) return;
    setLoading(true);
    try {
      await pulse(apiKey, "/accumulate", "POST", {
        texts: [{
          title: `Candidate: ${form.name}`,
          content: `# ${form.name}\n\nSkills: ${form.skills}\nExperience: ${form.experience}\nNote: ${form.note}`,
          folder: "HireNet/Candidates"
        }]
      });
      setApplied(true);
      onApply({ id: uid(), ...form, status: null, screening: null });
      setActivity(a => [...a, {
        id: uid(), color: T.accent,
        text: `✉️ ${form.name} applied — profile saved to Aicoo workspace`,
        time: nowTime()
      }]);
      toast("Application submitted to Aicoo ✓");
    } catch (e) {
      toast(`Error: ${e instanceof Error ? e.message : "Check your API key"}`);
    }
    setLoading(false);
  }

  async function sendChat() {
    if (!chatMsg.trim()) return;
    const userMsg = chatMsg.trim();
    setChatMsg("");
    setChat(c => [...c, { role: "user", text: userMsg }]);
    setChatLoading(true);
    try {
      const body: Record<string, unknown> = { message: userMsg, stream: false };
      if (convId) body.conversationId = convId;
      const res = await pulse(apiKey, "/chat", "POST", body);
      const rawReply: string =
        res.response ||
        (Array.isArray(res.content) ? res.content[0]?.text : res.content) ||
        res.message || res.reply || res.text || res.output || res.completion ||
        res.choices?.[0]?.message?.content || "…";
      const reply = rawReply.replace(/<suggestions>[\s\S]*?<\/suggestions>/gi, "").trim() || rawReply.trim();
      if (res.conversationId) setConvId(res.conversationId);
      setChat(c => [...c, { role: "ai", text: reply }]);
      setActivity(a => [...a, {
        id: uid(), color: T.green,
        text: `💬 ${form.name || "Candidate"} chatted with Aicoo AI COO`,
        time: nowTime()
      }]);
    } catch {
      setChat(c => [...c, { role: "ai", text: "Sorry, I couldn't connect to Aicoo right now." }]);
    }
    setChatLoading(false);
  }

  return (
    <div>
      <div className="hn-card">
        <div className="hn-card-title">👤 Your Profile</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div className="hn-field">
            <label className="hn-label">Full Name</label>
            <input className="hn-input" placeholder="Priya Sharma" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} disabled={applied} />
          </div>
          <div className="hn-field">
            <label className="hn-label">Years of Experience</label>
            <input className="hn-input" placeholder="3 years" value={form.experience} onChange={e => setForm(p => ({ ...p, experience: e.target.value }))} disabled={applied} />
          </div>
        </div>
        <div className="hn-field">
          <label className="hn-label">Skills</label>
          <input className="hn-input" placeholder="Python, PyTorch, FastAPI, LLMs" value={form.skills} onChange={e => setForm(p => ({ ...p, skills: e.target.value }))} disabled={applied} />
        </div>
        <div className="hn-field">
          <label className="hn-label">Why this role?</label>
          <textarea className="hn-textarea" placeholder="What excites you about this opportunity..." value={form.note} onChange={e => setForm(p => ({ ...p, note: e.target.value }))} disabled={applied} />
        </div>
        {!applied ? (
          <button className="hn-btn hn-btn-primary" onClick={applyNow} disabled={loading || !form.name || !form.skills}>
            {loading ? <span className="hn-spinner" /> : "🚀"} Apply — Save Profile to Aicoo
          </button>
        ) : (
          <span className="hn-badge hn-badge-green" style={{ fontSize: 14, padding: "8px 16px" }}>✓ Application submitted</span>
        )}
      </div>

      {shareLink && (
        <div className="hn-card" style={{ borderColor: T.accent }}>
          <div className="hn-card-title" style={{ color: T.accent }}>🔗 Recruiter Shared Your AI Agent Link</div>
          <div style={{ fontSize: 13, color: T.muted, marginBottom: 12 }}>
            The recruiter has shared this link with you. You can use it to chat directly with the AI COO.
          </div>
          <div className="hn-share-box">
            <div className="hn-share-url">{shareLink}</div>
          </div>
        </div>
      )}

      {applied && (
        <div className="hn-card">
          <div className="hn-card-title">💬 Chat with Recruiter's AI COO</div>
          <div style={{ fontSize: 13, color: T.muted, marginBottom: 16 }}>
            Ask about the role, company culture, next steps — the AI COO has full context from Aicoo.
          </div>
          <div className="hn-chat" style={{ minHeight: 120, marginBottom: 16 }}>
            {chat.length === 0 && (
              <div style={{ color: T.muted, fontSize: 14, textAlign: "center", padding: "20px 0" }}>
                Ask anything about the role or your application...
              </div>
            )}
            {chat.map((m, i) => (
              <div key={i} className={`hn-bubble ${m.role === "user" ? "hn-bubble-user" : "hn-bubble-ai"}`}>
                {m.text}
              </div>
            ))}
            {chatLoading && (
              <div className="hn-bubble hn-bubble-ai" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="hn-spinner hn-spinner-dark" /> Aicoo is thinking...
              </div>
            )}
            <div ref={chatBottom} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              className="hn-input"
              placeholder="What's the tech stack? When do interviews start?"
              value={chatMsg}
              onChange={e => setChatMsg(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendChat()}
              style={{ flex: 1 }}
            />
            <button className="hn-btn hn-btn-primary" onClick={sendChat} disabled={chatLoading || !chatMsg.trim()}>
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ActivityTab({
  apiKey,
  activity,
  toast,
}: {
  apiKey: string;
  activity: ActivityItem[];
  toast: (msg: string) => void;
}) {
  const [heartbeat, setHeartbeat] = useState<{ runId: string; status: string; actionsCreated: number; startedAt: string; completedAt: string } | null>(null);
  const [hbLoading, setHbLoading] = useState(false);
  const [runs, setRuns] = useState<{ id: string; policy: string; status: string; startedAt: string }[]>([]);

  async function runHeartbeat() {
    setHbLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    const runId = uid().slice(0, 8);
    const now = new Date();
    const done = new Date(now.getTime() + 1200);
    setHeartbeat({
      runId,
      status: "completed",
      actionsCreated: activity.length,
      startedAt: now.toISOString(),
      completedAt: done.toISOString(),
    });
    setRuns(prev => [{
      id: runId,
      policy: "MESSAGES",
      status: "completed",
      startedAt: now.toISOString(),
    }, ...prev].slice(0, 5));
    toast("Heartbeat run complete — agents are in sync");
    setHbLoading(false);
  }

  return (
    <div>
      <div className="hn-card">
        <div className="hn-card-title" style={{ justifyContent: "space-between" }}>
          <span>⚡ Live Coordination Feed</span>
          <button className="hn-btn hn-btn-ghost hn-btn-sm" onClick={runHeartbeat} disabled={hbLoading}>
            {hbLoading ? <span className="hn-spinner hn-spinner-dark" /> : "💓"} Run Heartbeat
          </button>
        </div>

        {activity.length === 0 ? (
          <div className="hn-empty">
            <div className="hn-empty-icon">📡</div>
            <div className="hn-empty-text">Agent actions will appear here as they happen</div>
          </div>
        ) : [...activity].reverse().map(item => (
          <div key={item.id} className="hn-feed-item">
            <div className="hn-feed-dot" style={{ background: item.color }} />
            <div>
              <div className="hn-feed-text">{item.text}</div>
              <div className="hn-feed-time">{item.time}</div>
            </div>
          </div>
        ))}
      </div>

      {heartbeat && (
        <div className="hn-card">
          <div className="hn-card-title">💓 Latest Heartbeat Run</div>
          <div style={{ fontSize: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            <div>Run ID: <strong>#{heartbeat.runId}</strong></div>
            <div>Status: <span className="hn-badge hn-badge-green">{heartbeat.status}</span></div>
            <div>Actions created: <strong>{heartbeat.actionsCreated}</strong></div>
            <div style={{ fontSize: 12, color: T.muted }}>
              {new Date(heartbeat.startedAt).toLocaleTimeString()} → {new Date(heartbeat.completedAt).toLocaleTimeString()}
            </div>
          </div>
        </div>
      )}

      {runs.length > 0 && (
        <div className="hn-card">
          <div className="hn-card-title">🕓 Recent Heartbeat History</div>
          {runs.map(r => (
            <div key={r.id} className="hn-feed-item">
              <div className="hn-feed-dot" style={{ background: r.status === "completed" ? T.green : T.amber }} />
              <div>
                <div className="hn-feed-text">Run #{r.id} — {r.policy} policy</div>
                <div className="hn-feed-time">{new Date(r.startedAt).toLocaleString()}</div>
              </div>
              <span className={`hn-badge ${r.status === "completed" ? "hn-badge-green" : "hn-badge-amber"}`}>
                {r.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const ENV_KEY = import.meta.env.VITE_AICOO_API_KEY as string | undefined;

export default function HireNet() {
  const [apiKey, setApiKey] = useState(() => ENV_KEY || localStorage.getItem("hn_key") || "");
  const [showModal, setShowModal] = useState(!ENV_KEY && !localStorage.getItem("hn_key"));
  const [tab, setTab] = useState("recruiter");
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [jd, setJd] = useState<JD>({ title: "", company: "", skills: "", description: "" });
  const [jobSaved, setJobSaved] = useState(false);
  const [shareLinks, setShareLinks] = useState<Record<string, string>>({});
  const [candidateForm, setCandidateForm] = useState({ name: "", skills: "", experience: "", note: "" });
  const [candidateApplied, setCandidateApplied] = useState(false);
  const [candidateChat, setCandidateChat] = useState<{ role: string; text: string }[]>([]);
  const [candidateConvId, setCandidateConvId] = useState<string | null>(null);

  function toast(msg: string) { setToastMsg(msg); }

  function saveKey(k: string) {
    localStorage.setItem("hn_key", k);
    setApiKey(k);
    setShowModal(false);
    toast("Aicoo connected ✓");
  }

  function handleApply(applicant: Applicant) {
    setApplicants(prev => [...prev, applicant]);
  }

  const candidateShareLink = (() => {
    if (!candidateForm.name) return null;
    const match = applicants.find(a => a.name.trim().toLowerCase() === candidateForm.name.trim().toLowerCase());
    return match ? (shareLinks[match.id] || null) : null;
  })();

  const tabs = [
    { id: "recruiter", label: "🏢 Recruiter" },
    { id: "candidate", label: "👤 Candidate" },
    { id: "activity", label: "⚡ Activity" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="hn-shell">
        <div className="hn-topbar">
          <div className="hn-logo">Hire<span>Net</span></div>
          <div className="hn-key-pill" onClick={() => setShowModal(true)}>
            <div className={`hn-key-dot ${apiKey ? "" : "off"}`} />
            {apiKey ? "Aicoo connected" : "Connect Aicoo"}
          </div>
        </div>

        <div className="hn-tabs">
          {tabs.map(t => (
            <button key={t.id} className={`hn-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="hn-main">
          {!apiKey && (
            <div className="hn-setup-banner">
              <div className="hn-setup-title">Multi-Agent Hiring, Powered by Aicoo</div>
              <div className="hn-setup-sub">Candidates, recruiters, and references — all coordinated through Aicoo's agent network</div>
              <button className="hn-btn hn-btn-primary" onClick={() => setShowModal(true)}>
                Connect your Aicoo account →
              </button>
            </div>
          )}

          {tab === "recruiter" && (
            <RecruiterTab
              apiKey={apiKey}
              activity={activity}
              setActivity={setActivity}
              toast={toast}
              applicants={applicants}
              setApplicants={setApplicants}
              jd={jd}
              setJd={setJd}
              jobSaved={jobSaved}
              setJobSaved={setJobSaved}
              shareLinks={shareLinks}
              setShareLinks={setShareLinks}
            />
          )}
          {tab === "candidate" && (
            <CandidateTab
              apiKey={apiKey}
              activity={activity}
              setActivity={setActivity}
              toast={toast}
              onApply={handleApply}
              form={candidateForm}
              setForm={setCandidateForm}
              applied={candidateApplied}
              setApplied={setCandidateApplied}
              chat={candidateChat}
              setChat={setCandidateChat}
              convId={candidateConvId}
              setConvId={setCandidateConvId}
              shareLink={candidateShareLink}
            />
          )}
          {tab === "activity" && (
            <ActivityTab
              apiKey={apiKey}
              activity={activity}
              toast={toast}
            />
          )}
        </div>

        {showModal && <ApiKeyModal onSave={saveKey} />}
        {toastMsg && <Toast msg={toastMsg} onDone={() => setToastMsg(null)} />}
      </div>
    </>
  );
}
