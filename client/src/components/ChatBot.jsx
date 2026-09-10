import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiMessageCircle, FiX, FiSend, FiCpu } from 'react-icons/fi';

/**
 * VSMP AI Assistant — floating chat widget.
 * Works for guests (services, booking help, contact) and logged-in users
 * (live personal data: bookings, invoices, vehicles, jobs, admin snapshot).
 */
const ChatBot = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [unseen, setUnseen] = useState(true);
  const bodyRef = useRef(null);
  const initedFor = useRef(null);

  // (Re)initialize greeting when opened or when the logged-in user changes
  useEffect(() => {
    if (!open) return;
    const key = user?._id || 'guest';
    if (initedFor.current === key && messages.length > 0) return;
    initedFor.current = key;
    setMessages([]);
    setBusy(true);
    api.post('/assistant/chat', { message: '__init__' })
      .then((res) => {
        const d = res.data.data;
        setMessages([{ from: 'bot', text: d.reply, links: d.links || [] }]);
        setSuggestions(d.suggestions || []);
      })
      .catch(() => {
        setMessages([{ from: 'bot', text: "Hi! I'm the VSMP Assistant. Ask me about services, bookings, invoices or timings.", links: [] }]);
        setSuggestions(['What services do you offer?', 'How does booking work?']);
      })
      .finally(() => setBusy(false));
  }, [open, user?._id]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, busy]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || busy) return;
    setInput('');
    setSuggestions([]);
    setMessages((m) => [...m, { from: 'user', text: msg }]);
    setBusy(true);
    try {
      const res = await api.post('/assistant/chat', { message: msg });
      const d = res.data.data;
      setMessages((m) => [...m, { from: 'bot', text: d.reply, links: d.links || [] }]);
      setSuggestions(d.suggestions || []);
    } catch {
      setMessages((m) => [...m, { from: 'bot', text: 'Sorry, I had trouble replying. Please try again in a moment.', links: [] }]);
    } finally {
      setBusy(false);
    }
  };

  const goto = (to) => {
    setOpen(false);
    navigate(to);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => { setOpen(!open); setUnseen(false); }}
        aria-label="Open VSMP Assistant"
        className="fixed bottom-5 right-5 z-[90] h-14 w-14 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-xl shadow-blue-600/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-transform"
      >
        {open ? <FiX size={24} /> : <FiMessageCircle size={24} />}
        {!open && unseen && <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-full bg-red-500 border-2 border-white animate-pulse" />}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-24 right-5 z-[90] w-[calc(100vw-2.5rem)] max-w-sm rounded-2xl overflow-hidden shadow-2xl shadow-slate-950/50 border border-white/10 bg-slate-950 flex flex-col"
          style={{ height: 'min(560px, calc(100vh - 8rem))' }}>
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-700 to-cyan-600 px-4 py-3.5 flex items-center gap-3">
            <span className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center text-white"><FiCpu size={18} /></span>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-sm leading-tight">VSMP Assistant</p>
              <p className="text-blue-100 text-[11px] flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" /> Online · {user ? `helping ${user.name.split(' ')[0]}` : 'ask me anything'}
              </p>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white p-1"><FiX size={18} /></button>
          </div>

          {/* Messages */}
          <div ref={bodyRef} className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                  m.from === 'user'
                    ? 'bg-gradient-to-br from-blue-600 to-cyan-600 text-white rounded-br-md'
                    : 'bg-white/10 text-slate-100 border border-white/10 rounded-bl-md'
                }`}>
                  {m.text}
                  {m.links?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      {m.links.map((l) => (
                        <button key={l.to + l.label} onClick={() => goto(l.to)}
                          className="text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 rounded-full px-3 py-1.5 hover:bg-cyan-500/30 transition-colors">
                          {l.label} →
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start">
                <div className="bg-white/10 border border-white/10 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1.5">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: `${d * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && !busy && (
            <div className="px-3 pb-2 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)}
                  className="text-xs font-semibold bg-white/5 text-slate-300 border border-white/15 rounded-full px-3 py-1.5 hover:bg-white/15 hover:text-white transition-colors">
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={(e) => { e.preventDefault(); send(); }}
            className="p-3 border-t border-white/10 flex gap-2 bg-slate-900/60">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything…"
              maxLength={500}
              className="flex-1 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-cyan-400"
            />
            <button disabled={busy || !input.trim()}
              className="h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center disabled:opacity-40 hover:brightness-110 transition">
              <FiSend size={17} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatBot;
