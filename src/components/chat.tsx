'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { bi, getPerson, same, type Text } from '@/lib/catalog';
import { nameOf, newId, respond, seed, type Chat, type Staff } from '@/lib/workspace';
import { usePlatform } from './platform';
import { Avatar, DemoNote, Pill, Status } from './ui';

export function ChatBox({ staff, preview = false }: { staff: Staff; preview?: boolean }) {
  const { w, t, l, send, can, date, fa } = usePlatform();
  const p = getPerson(staff.person);
  const name = nameOf(staff);
  const [input, setInput] = useState('');
  const [samples, setSamples] = useState<Chat[]>([]);
  const [typing, setTyping] = useState('');
  const history = useRef<HTMLDivElement>(null);
  const chats = preview ? samples : w.chats.filter((m) => m.uid === staff.uid);
  const disabled = !preview && (staff.paused || !can('chat'));
  useEffect(() => {
    if (!typing) return;
    const timeout = setTimeout(() => setTyping(''), 850);
    return () => clearTimeout(timeout);
  }, [typing]);
  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight;
  }, [chats.length, typing]);
  function ask(message: Text) {
    if (!message.en.trim() || disabled || typing) return;
    const id = newId();
    if (preview) {
      const { reply } = respond(message, staff, seed());
      setSamples((s) => [...s, { id, message, uid: staff.uid, reply, at: Date.now() }]);
    } else if (!send({ type: 'chat', uid: staff.uid, message, id }, null)) return;
    setInput('');
    setTyping(id);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    ask(same(input.trim()));
  }
  const prompts = [
    bi('Prepare this month’s financial report.', 'گزارش مالی این ماه را آماده کن.'),
    bi('Check products with low inventory.', 'کالاهای با موجودی کم را بررسی کن.'),
    bi('Analyze today’s sales performance.', 'عملکرد فروش امروز را تحلیل کن.'),
    bi('Summarize today’s calls.', 'تماس‌های امروز را خلاصه کن.'),
  ];
  const suggestions = [
    prompts[p.id] ?? p.duties[0],
    ...(staff.permissions[2] ? [bi('Review CRM contacts', 'مرور مخاطبان CRM')] : [p.duties[1]]),
  ];
  return (
    <div className="chat-shell">
      <div className="spread">
        <div className="row">
          <Avatar id={p.id} size={42} />
          <div>
            <h4>{l(name)}</h4>
            <small>{l(p.title)}</small>
          </div>
        </div>
        {preview ? (
          <Pill dot tone="success">
            {t('Preview', 'پیش‌نمایش')}
          </Pill>
        ) : (
          <Status staff={staff} />
        )}
      </div>
      <div className="chat-history" ref={history} role="log" aria-live="polite">
        <div className="bubble-line">
          <Avatar id={p.id} size={28} />
          <div className="bubble">
            {t(
              `Hello, I’m ${name.en}, your ${p.title.en}. How can I help today?`,
              `سلام، من ${name.fa} هستم، ${p.title.fa} شما. امروز چطور می‌توانم کمکتان کنم؟`,
            )}
          </div>
        </div>
        {chats.map((c) => (
          <div key={c.id} className="message-pair">
            <div className="bubble-line own">
              <div className="bubble">
                <div dir="auto">{l(c.message)}</div>
                <small>{date(c.at, 'time')}</small>
              </div>
            </div>
            <div className="bubble-line">
              <Avatar id={p.id} size={28} />
              <div className="bubble">
                {typing === c.id ? (
                  <span className="typing">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  <>
                    {l(c.reply)}
                    <small>{date(c.at, 'time')}</small>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="chat-form">
        {!disabled && (
          <div className="row wrap suggestions">
            {suggestions.map((q) => (
              <button key={q.en} disabled={!!typing} onClick={() => ask(q)}>
                <Sparkles size={13} />
                {l(q)}
              </button>
            ))}
          </div>
        )}
        <form className="row" onSubmit={submit}>
          <input
            dir="auto"
            disabled={disabled}
            value={input}
            maxLength={1000}
            aria-label={t('Message', 'پیام')}
            placeholder={
              disabled
                ? t('Chat is not available', 'گفت‌وگو غیرفعال است')
                : t(`Message ${name.en}…`, `پیام به ${name.fa}…`)
            }
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            aria-label={t('Send', 'ارسال')}
            className="send-btn"
            disabled={!!typing || !input.trim() || disabled}
          >
            <Send size={17} style={{ transform: fa ? 'scaleX(-1)' : undefined }} />
          </button>
        </form>
        <DemoNote small>
          {t(
            'Simulated replies from sample data. No live AI or external actions.',
            'پاسخ‌های شبیه‌سازی‌شده با داده نمونه؛ بدون هوش مصنوعی زنده یا عملیات خارجی.',
          )}
        </DemoNote>
      </div>
    </div>
  );
}
