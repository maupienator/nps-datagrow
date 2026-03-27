import { useState, useEffect, useRef } from "react";

const BRAND = "#0A1628";
const ACCENT = "#00C48C";

// ✏️ Pas dit aan naar jouw eigen e-mailadres
const YOUR_EMAIL = "maurijn@datagrow.nl";

const questions = [
  {
    id: "nps",
    type: "score",
    min: 0,
    max: 10,
    bot: (name, grower) =>
      `Hoi ${name}! 👋 Fijn dat de samenwerking met **${grower}** een vervolg krijgt.\n\nIk stel je een aantal vragen over hoe de samenwerking bevalt — neem gerust de tijd om uitgebreid te antwoorden.\n\nOp een schaal van **0 tot 10**: hoe waarschijnlijk is het dat je Datagrow aanbeveelt aan een collega of ander bedrijf?`,
    label: "0 = zeer onwaarschijnlijk · 10 = zeer waarschijnlijk",
  },
  {
    id: "nps_reason",
    type: "text",
    bot: (_, __, prev) => {
      const score = prev?.nps;
      if (score >= 7)
        return `Bedankt voor je **${score}**! Kun je me vertellen over een specifieke recente ervaring met Datagrow die er echt uitspringt en heeft bijgedragen aan je score?`;
      return `Bedankt voor je eerlijkheid — een **${score}**. Kun je me vertellen over een moment recentelijk waarop dingen niet zo soepel verliepen als je had gehoopt met Datagrow, en welke impact dat had?`;
    },
    placeholder: "Beschrijf een concrete ervaring...",
  },
  {
    id: "grower_positive",
    type: "text",
    bot: (_, grower) =>
      `Kun je me vertellen over een specifiek moment recentelijk waarop de bijdrage van **${grower}** een significant positieve impact had op je werk of projectdoelen?`,
    placeholder: "Beschrijf een concreet voorbeeld...",
  },
  {
    id: "grower_improve",
    type: "text",
    bot: (_, grower) =>
      `En aan de andere kant — kun je je gevallen herinneren waarin je vond dat de aanpak van **${grower}** anders of verbeterd had kunnen worden?`,
    placeholder: "Beschrijf wat er beter had gekund...",
    optional: true,
  },
  {
    id: "datagrow_collab",
    type: "text",
    bot: () =>
      `Kun je een recente interactie of situatie beschrijven waarin je contact opnam met Datagrow voor communicatie, ondersteuning of bereikbaarheid? Loop met me door wat er gebeurde, en hoe die ervaring voor je was.`,
    placeholder: "Beschrijf je ervaring met Datagrow...",
  },
  {
    id: "improvement",
    type: "text",
    bot: () =>
      `Zijn er de afgelopen maanden specifieke uitdagingen of frustraties geweest die je hebt ervaren, waarbij je vond dat Datagrow andere of aanvullende ondersteuning had kunnen bieden? *(optioneel — druk op Enter om over te slaan)*`,
    placeholder: "Beschrijf eventuele uitdagingen...",
    optional: true,
  },
  {
    id: "expansion",
    type: "text",
    bot: () =>
      `Zijn er, naast ons huidige werk, recentelijk uitdagingen of initiatieven geweest binnen andere teams of afdelingen in je organisatie waarbij je dacht: 'Als we hier maar meer data-expertise hadden...'? *(optioneel — druk op Enter om over te slaan)*`,
    placeholder: "Beschrijf eventuele mogelijkheden...",
    optional: true,
  },
];

function npsLabel(score) {
  if (score >= 9) return { label: "Promotor", color: ACCENT };
  if (score >= 7) return { label: "Passief", color: "#FFB347" };
  return { label: "Detractor", color: "#FF6B6B" };
}

function ScoreButtons({ min, max, onSelect, selected }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
      {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => {
        const isSelected = selected === n;
        const color = n <= 6 ? "#FF6B6B" : n <= 8 ? "#FFB347" : ACCENT;
        return (
          <button key={n} onClick={() => onSelect(n)} style={{
            width: 44, height: 44, borderRadius: 12,
            border: isSelected ? `2.5px solid ${color}` : "2px solid #e2e8f0",
            background: isSelected ? color : "#fff",
            color: isSelected ? "#fff" : "#334155",
            fontWeight: 700, fontSize: 15, cursor: "pointer",
            transition: "all 0.15s", fontFamily: "inherit",
          }}>{n}</button>
        );
      })}
    </div>
  );
}

function ChoiceButtons({ choices, onSelect, selected }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
      {choices.map((c) => (
        <button key={c} onClick={() => onSelect(c)} style={{
          padding: "10px 18px", borderRadius: 12,
          border: selected === c ? `2px solid ${ACCENT}` : "2px solid #e2e8f0",
          background: selected === c ? `${ACCENT}18` : "#fff",
          color: selected === c ? ACCENT : "#334155",
          fontWeight: 600, fontSize: 14, cursor: "pointer",
          textAlign: "left", transition: "all 0.15s", fontFamily: "inherit",
        }}>{c}</button>
      ))}
    </div>
  );
}

function BotMessage({ text }) {
  const lines = text.split("\n").filter(Boolean);
  const renderLine = (line) =>
    line.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
      part.startsWith("**")
        ? <strong key={i} style={{ color: BRAND }}>{part.slice(2, -2)}</strong>
        : <span key={i}>{part}</span>
    );
  return (
    <div style={{ display: "flex", gap: 10, marginBottom: 16, animation: "fadeUp 0.3s ease" }}>
      <div style={{ width: 32, height: 32, borderRadius: "50%", background: ACCENT, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontWeight: 800, color: "#fff", fontSize: 13 }}>D</div>
      <div style={{ background: "#f1f5f9", borderRadius: "16px 16px 16px 4px", padding: "12px 16px", maxWidth: "80%", fontSize: 14, lineHeight: 1.65, color: "#1e293b" }}>
        {lines.map((line, i) => (
          <p key={i} style={{ margin: i < lines.length - 1 ? "0 0 8px 0" : 0 }}>{renderLine(line)}</p>
        ))}
      </div>
    </div>
  );
}

function UserMessage({ text }) {
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16, animation: "fadeUp 0.2s ease" }}>
      <div style={{ background: BRAND, color: "#fff", borderRadius: "16px 16px 4px 16px", padding: "10px 16px", maxWidth: "75%", fontSize: 14, lineHeight: 1.6 }}>{text}</div>
    </div>
  );
}

function ResultsSummary({ answers, managerName, growerName }) {
  const [copied, setCopied] = useState(null);
  const date = new Date().toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  const { label: npsType, color: npsColor } = npsLabel(answers.nps);
  const fmt = (val) => val && val !== "(overgeslagen)" ? val : "—";
  const expansionFlag = fmt(answers.expansion) !== "—";

  const plainText =
`NPS Survey — Datagrow
Datum: ${date}
Manager: ${managerName}
Grower: ${growerName}

NPS-score: ${answers.nps}/10 (${npsType})
Toelichting: ${fmt(answers.nps_reason)}

Grower — positieve impact: ${fmt(answers.grower_positive)}
Grower — verbeterpunten: ${fmt(answers.grower_improve)}

Samenwerking Datagrow: ${fmt(answers.datagrow_collab)}

Uitdagingen / verbeterpunten: ${fmt(answers.improvement)}

Uitbreidingsmogelijkheden: ${fmt(answers.expansion)}${expansionFlag ? "\n⚠️ Actie vereist: opvolgen binnen 48 uur (Stap 6 SOP)" : ""}`;

  const slackText =
`*NPS Survey afgerond* — ${date}
*Manager:* ${managerName}  |  *Grower:* ${growerName}

*NPS:* ${answers.nps}/10 (${npsType}) — _${fmt(answers.nps_reason)}_

*Grower — positieve impact:* ${fmt(answers.grower_positive)}
*Grower — verbeterpunten:* ${fmt(answers.grower_improve)}

*Samenwerking Datagrow:* ${fmt(answers.datagrow_collab)}
*Uitdagingen:* ${fmt(answers.improvement)}
*Uitbreidingsmogelijkheden:* ${fmt(answers.expansion)}${expansionFlag ? "\n\n:warning: Uitbreidingssignaal — opvolgen binnen 48 uur" : ""}`;

  const mailSubject = `NPS Survey — ${growerName} / ${managerName} — ${date}`;
  const mailBody = plainText;
  const mailtoHref = `mailto:${YOUR_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;

  const copy = (text, key) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2200);
    });
  };

  const Row = ({ label, value, valueColor }) => (
    <div style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid #f1f5f9", alignItems: "flex-start" }}>
      <span style={{ minWidth: 170, fontSize: 13, color: "#64748B", fontWeight: 600, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, color: valueColor || "#1E293B", fontWeight: valueColor ? 700 : 400, lineHeight: 1.5 }}>{value}</span>
    </div>
  );

  const ActionBtn = ({ href, onClick, label, emoji, id, primary }) => {
    const isActive = copied === id;
    const base = {
      display: "flex", alignItems: "center", gap: 6,
      padding: "10px 18px", borderRadius: 10, fontWeight: 600,
      fontSize: 13, cursor: "pointer", fontFamily: "inherit",
      textDecoration: "none", transition: "all 0.2s",
      border: primary
        ? "none"
        : `1.5px solid ${isActive ? ACCENT : "#e2e8f0"}`,
      background: primary
        ? ACCENT
        : isActive ? `${ACCENT}12` : "#fff",
      color: primary ? "#fff" : isActive ? ACCENT : "#475569",
    };
    if (href) return <a href={href} target="_blank" rel="noreferrer" style={base}>{emoji} {label}</a>;
    return <button onClick={onClick} style={base}>{isActive ? "✓ Gekopieerd!" : `${emoji} ${label}`}</button>;
  };

  return (
    <div style={{ animation: "fadeUp 0.4s ease", background: "#fff", borderRadius: 20, border: "1.5px solid #e2e8f0", overflow: "hidden", marginTop: 8 }}>

      {/* Header */}
      <div style={{ background: BRAND, padding: "20px 24px" }}>
        <div style={{ fontSize: 11, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Survey resultaat</div>
        <div style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>{managerName} — {growerName}</div>
        <div style={{ fontSize: 13, color: "#94A3B8", marginTop: 2 }}>{date}</div>
      </div>

      {/* Score card */}
      <div style={{ padding: "20px 24px 8px" }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 90, background: "#f8fafc", borderRadius: 14, padding: "14px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "#94A3B8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>NPS</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: npsColor, margin: "4px 0 4px" }}>{answers.nps}/10</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: npsColor, background: `${npsColor}18`, padding: "2px 8px", borderRadius: 20, display: "inline-block" }}>{npsType}</div>
          </div>
        </div>

        <Row label="NPS toelichting" value={fmt(answers.nps_reason)} />
        <Row label="Grower — positief" value={fmt(answers.grower_positive)} />
        <Row label="Grower — verbeter" value={fmt(answers.grower_improve)} />
        <Row label="Samenwerking Datagrow" value={fmt(answers.datagrow_collab)} />
        <Row label="Uitdagingen" value={fmt(answers.improvement)} />
        <Row label="Uitbreidingsmogelijkheden" value={fmt(answers.expansion)} valueColor={expansionFlag ? "#D97706" : undefined} />
      </div>

      {/* Action flag */}
      {expansionFlag && (
        <div style={{ margin: "12px 24px", background: "#FFFBEB", border: "1.5px solid #FCD34D", borderRadius: 12, padding: "12px 16px", fontSize: 13, color: "#92400E" }}>
          <strong>⚠️ Actie vereist:</strong> uitbreidingssignaal ontvangen — opvolgen binnen 48 uur (Stap 6 SOP).
        </div>
      )}

      {/* Action buttons */}
      <div style={{ padding: "16px 24px 20px", borderTop: "1px solid #f1f5f9", background: "#f8fafc" }}>
        <div style={{ fontSize: 11, color: "#94A3B8", fontWeight: 700, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>Opslaan & delen</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <ActionBtn primary href={mailtoHref} label="Verstuur naar mijzelf" emoji="📧" />
          <ActionBtn id="docs" onClick={() => copy(plainText, "docs")} label="Google Docs / Pipedrive" emoji="📄" />
          <ActionBtn id="slack" onClick={() => copy(slackText, "slack")} label="Slack" emoji="💬" />
        </div>
        <p style={{ fontSize: 12, color: "#94A3B8", margin: "12px 0 0" }}>
          📧 opent je e-mailclient met de resultaten vooringevuld naar <strong>{YOUR_EMAIL}</strong>
        </p>
      </div>
    </div>
  );
}

export default function NPSChatbot() {
  const [phase, setPhase] = useState("setup");
  const [managerName, setManagerName] = useState("");
  const [growerName, setGrowerName] = useState("");
  const [messages, setMessages] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [pendingInput, setPendingInput] = useState(null);
  const [inputText, setInputText] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pendingInput, phase]);

  const startChat = () => {
    if (!managerName.trim() || !growerName.trim()) return;
    setPhase("chat");
    showQuestion(0, {});
  };

  const showQuestion = (idx, prevAnswers) => {
    const q = questions[idx];
    const botText = q.bot(managerName, growerName, prevAnswers);
    setMessages(prev => [...prev, { type: "bot", text: botText, id: Date.now() }]);
    setTimeout(() => setPendingInput({ ...q, idx }), 500);
  };

  const handleAnswer = (qId, value, displayText) => {
    const newAnswers = { ...answers, [qId]: value };
    setAnswers(newAnswers);
    setPendingInput(null);
    setMessages(prev => [...prev, { type: "user", text: displayText || String(value), id: Date.now() + 1 }]);
    const next = currentQ + 1;
    setCurrentQ(next);
    if (next < questions.length) {
      setTimeout(() => showQuestion(next, newAnswers), 400);
    } else {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          type: "bot",
          text: `Bedankt voor je feedback, ${managerName}! 🙏 Hieronder vind je een samenvatting — stuur hem direct naar jezelf of kopieer naar Pipedrive of Slack.`,
          id: Date.now() + 2,
        }]);
        setPhase("done");
      }, 400);
    }
  };

  const handleTextSubmit = (q) => {
    const val = inputText.trim();
    if (!val && !q.optional) return;
    handleAnswer(q.id, val || "(overgeslagen)", val || "—");
    setInputText("");
  };

  if (phase === "setup") return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", padding: 20 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>
      <div style={{ background: "#fff", borderRadius: 24, padding: 40, width: "100%", maxWidth: 420, boxShadow: "0 8px 40px rgba(0,0,0,0.08)" }}>
        <div style={{ width: 48, height: 48, background: ACCENT, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#fff", fontSize: 20, marginBottom: 24 }}>D</div>
        <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800, color: BRAND }}>NPS Survey starten</h2>
        <p style={{ margin: "0 0 28px", color: "#64748b", fontSize: 14 }}>Vul de naam van de manager en de Grower in om de chatbot te personaliseren.</p>
        {[["Naam manager", managerName, setManagerName, "bijv. Joost de Vries"], ["Naam Grower", growerName, setGrowerName, "bijv. Lisa Bakker"]].map(([label, val, setter, ph]) => (
          <div key={label} style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>
            <input value={val} onChange={e => setter(e.target.value)} placeholder={ph}
              onKeyDown={e => e.key === "Enter" && startChat()}
              style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "2px solid #e2e8f0", fontSize: 14, fontFamily: "inherit", color: BRAND, outline: "none", boxSizing: "border-box" }}
              onFocus={e => e.target.style.border = `2px solid ${ACCENT}`}
              onBlur={e => e.target.style.border = "2px solid #e2e8f0"} />
          </div>
        ))}
        <button onClick={startChat} disabled={!managerName.trim() || !growerName.trim()}
          style={{ width: "100%", padding: "14px", borderRadius: 14, background: ACCENT, color: "#fff", fontWeight: 700, fontSize: 15, border: "none", cursor: "pointer", marginTop: 8, fontFamily: "inherit", opacity: (!managerName.trim() || !growerName.trim()) ? 0.4 : 1 }}>
          Survey starten →
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", flexDirection: "column", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        input:focus { outline: none; }
      `}</style>

      <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "14px 20px", display: "flex", alignItems: "center", gap: 12, position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ width: 36, height: 36, background: ACCENT, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#fff", fontSize: 15 }}>D</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: BRAND }}>Datagrow · NPS Check-in</div>
          <div style={{ fontSize: 12, color: "#64748b" }}>Samenwerking met {growerName}</div>
        </div>
        {phase !== "done" && (
          <div style={{ marginLeft: "auto", fontSize: 12, color: "#94a3b8" }}>{Math.min(currentQ + 1, questions.length)}/{questions.length}</div>
        )}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "24px 16px 32px", maxWidth: 640, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        {messages.map((m) =>
          m.type === "bot"
            ? <BotMessage key={m.id} text={m.text} />
            : <UserMessage key={m.id} text={m.text} />
        )}

        {pendingInput && (
          <div style={{ animation: "fadeUp 0.3s ease", marginBottom: 12 }}>
            {pendingInput.label && (
              <div style={{ fontSize: 11, color: "#94a3b8", marginLeft: 42, marginBottom: 6 }}>{pendingInput.label}</div>
            )}
            <div style={{ marginLeft: 42 }}>
              {pendingInput.type === "score" && (
                <ScoreButtons min={pendingInput.min} max={pendingInput.max} selected={answers[pendingInput.id]}
                  onSelect={(n) => handleAnswer(pendingInput.id, n, `${n} / ${pendingInput.max}`)} />
              )}
              {pendingInput.type === "text" && (
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <input autoFocus value={inputText} onChange={e => setInputText(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleTextSubmit(pendingInput)}
                    placeholder={pendingInput.placeholder}
                    style={{ flex: 1, padding: "11px 14px", borderRadius: 12, border: `2px solid ${ACCENT}`, fontSize: 14, fontFamily: "inherit", color: BRAND, boxSizing: "border-box" }} />
                  <button onClick={() => handleTextSubmit(pendingInput)}
                    style={{ padding: "0 18px", borderRadius: 12, background: ACCENT, color: "#fff", border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>→</button>
                </div>
              )}
              {pendingInput.type === "choice" && (
                <ChoiceButtons choices={pendingInput.choices} selected={answers[pendingInput.id]}
                  onSelect={(c) => handleAnswer(pendingInput.id, c, c)} />
              )}
            </div>
          </div>
        )}

        {phase === "done" && Object.keys(answers).length === questions.length && (
          <ResultsSummary answers={answers} managerName={managerName} growerName={growerName} />
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
