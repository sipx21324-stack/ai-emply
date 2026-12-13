'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AudioLines,
  CirclePlay,
  Clock3,
  ContactRound,
  FileText,
  Headphones,
  ListPlus,
  MessageSquareText,
  Network,
  Pause,
  PhoneCall,
  PhoneForwarded,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Play,
  Save,
  Server,
  Settings2,
  Sparkles,
  UserRound,
  Waypoints,
} from 'lucide-react';
import { bi, getPerson, schedules, type Lang } from '@/lib/catalog';
import { calls, callTabs, sentiments, voiceLanguages, type Call } from '@/lib/calls';
import { infrastructure, voiceSkills } from '@/lib/services';
import { usePlatform } from './platform';
import {
  Avatar,
  Arrow,
  Button,
  DemoNote,
  Empty,
  Field,
  Heading,
  PanelHead,
  Pill,
  SearchField,
  Tabs,
  Toggle,
} from './ui';
import { ConnectionStatus, ServiceCard } from './admin';
import { Chart, Legend, Range } from './charts';

const pages = ['overview', 'calls', 'receptionist', 'infrastructure'];
function timeLabel(time: number, fa: boolean) {
  const value = Math.max(0, Math.round(time || 0));
  const display = [Math.floor(value / 60), value % 60].map((s) => String(s).padStart(2, '0')).join(':');
  return fa ? display.replace(/\d/g, (s) => '۰۱۲۳۴۵۶۷۸۹'[+s]) : display;
}
function VoiceMetrics({ range }: { range: number }) {
  const { t, n, fa } = usePlatform();
  const factor = [1, 4.06, 12.23][range];
  const answered = Math.round(1142 * factor);
  const ai = Math.round(867 * factor);
  const incoming = Math.round(824 * factor);
  const missed = Math.round(62 * factor);
  const data = [
    { title: t('Incoming', 'تماس ورودی'), icon: PhoneIncoming, v: n(incoming) },
    { title: t('Outgoing', 'تماس خروجی'), icon: PhoneOutgoing, v: n(answered + missed - incoming) },
    { title: t('Answered', 'پاسخ داده‌شده'), icon: PhoneCall, v: n(answered) },
    { title: t('Missed', 'از دست رفته'), icon: PhoneMissed, v: n(missed) },
    { title: t('Avg. duration', 'میانگین مدت'), icon: Clock3, v: timeLabel([204, 212, 197][range], fa) },
    { title: t('AI handled', 'پاسخ هوشمند'), icon: AudioLines, v: n(ai) },
    { title: t('Human transfers', 'ارجاع به کارشناس'), icon: PhoneForwarded, v: n(answered - ai) },
  ];
  return (
    <div className="panel voice-metrics">
      {data.map(({ title, icon: Icon, v }, i) => (
        <div key={i}>
          <Icon size={19} />
          <b dir="ltr">{v}</b>
          <small>{title}</small>
        </div>
      ))}
    </div>
  );
}
function Sentiment({ call }: { call: Call }) {
  const { l } = usePlatform();
  return (
    <Pill dot tone={['success', '', 'signature'][call.sentiment]}>
      {l(sentiments[call.sentiment])}
    </Pill>
  );
}
function CallLog({ compact = false }: { compact?: boolean }) {
  const { t, l, n, w, lang, fa, go } = usePlatform();
  const [search, setSearch] = useState('');
  const [direction, setDirection] = useState(0);
  const [sentiment, setSentiment] = useState(-1);
  const visible = calls.filter((call) => {
    const c = w.contacts.find((c) => c.id === call.contact)!;
    return (
      (!direction ||
        (direction === 1 && !call.outgoing) ||
        (direction === 2 && call.outgoing) ||
        (direction === 3 && call.transferred)) &&
      (sentiment === -1 || sentiment === call.sentiment) &&
      (!search ||
        [
          c.phone,
          c.name.fa,
          c.name.en,
          c.company.fa,
          c.company.en,
          call.subject.fa,
          call.subject.en,
          ...call.sample.script.map((m) => m.fa + ' ' + m.en),
        ]
          .join(' ')
          .toLowerCase()
          .includes(search.trim().toLowerCase()))
    );
  });
  return (
    <div className="stack">
      {!compact && (
        <div className="spread wrap">
          <SearchField
            value={search}
            set={setSearch}
            placeholder={t('Search callers or transcripts…', 'جست‌وجوی تماس‌گیرنده یا متن تماس…')}
          />
          <div className="row wrap">
            <select
              className="range"
              aria-label={t('Call type', 'نوع تماس')}
              value={direction}
              onChange={(e) => setDirection(+e.target.value)}
            >
              {[
                t('All calls', 'همه تماس‌ها'),
                t('Incoming', 'ورودی'),
                t('Outgoing', 'خروجی'),
                t('Transferred', 'ارجاع‌شده'),
              ].map((label, i) => (
                <option key={i} value={i}>
                  {label}
                </option>
              ))}
            </select>
            <select
              className="range"
              value={sentiment}
              aria-label={t('Sentiment', 'احساس مشتری')}
              onChange={(e) => setSentiment(+e.target.value)}
            >
              <option value={-1}>{t('All sentiments', 'همه احساسات')}</option>
              {sentiments.map((s, i) => (
                <option key={i} value={i}>
                  {l(s)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
      <section className="panel call-log">
        <PanelHead
          title={
            compact
              ? t('Recent call samples', 'نمونه تماس‌های اخیر')
              : t('Recordings & transcripts', 'ضبط و متن مکالمات')
          }
          icon={Headphones}
          action={
            compact ? (
              <Button variant="text" onClick={() => go('voice/calls')}>
                {t('Call intelligence', 'تحلیل تماس‌ها')}
                <Arrow size={16} />
              </Button>
            ) : (
              <Pill>
                {n(visible.length)} {t('samples', 'نمونه')}
              </Pill>
            )
          }
        />
        {visible.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {[
                    t('Caller', 'تماس‌گیرنده'),
                    t('Subject', 'موضوع'),
                    t('Direction', 'نوع تماس'),
                    t('Duration', 'مدت'),
                    t('Sentiment', 'احساس مشتری'),
                    t('Recording', 'فایل صوتی'),
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((call) => {
                  const customer = w.contacts.find((c) => c.id === call.contact)!;
                  const jump = () => go('voice/call/' + call.id);
                  const stamps = call.sample[lang];
                  return (
                    <tr key={call.id}>
                      <td>
                        <button className="row" onClick={jump}>
                          <span className="call-icon">
                            {call.outgoing ? <PhoneOutgoing size={17} /> : <PhoneIncoming size={17} />}
                          </span>
                          <div>
                            <strong>{l(customer.name)}</strong>
                            <small dir="ltr">{customer.phone || l(customer.company)}</small>
                          </div>
                        </button>
                      </td>
                      <td>
                        <button onClick={jump}>{l(call.subject)}</button>
                      </td>
                      <td>
                        {call.outgoing ? t('Outgoing', 'خروجی') : t('Incoming', 'ورودی')}
                        {call.transferred && <small>{t('Transferred', 'انتقال به کارشناس')}</small>}
                      </td>
                      <td>
                        <bdi>{timeLabel(stamps[stamps.length - 1], fa)}</bdi>
                      </td>
                      <td>
                        <Sentiment call={call} />
                      </td>
                      <td>
                        <Button variant="text" onClick={jump}>
                          <CirclePlay size={19} />
                          {t('Listen & review', 'شنیدن و بررسی')}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>{t('No matching calls', 'تماسی پیدا نشد')}</Empty>
        )}
      </section>
    </div>
  );
}
function VoiceDashboard() {
  const { t, l, n, w, go, open } = usePlatform();
  const [range, setRange] = useState(0);
  return (
    <div className="stack loose">
      <div className="spread">
        <div className="row">
          <Pill dot tone="info">
            {t('Simulated calls', 'تماس‌های نمایشی')}
          </Pill>
          <small className="desktop-hint">
            {t('No live PBX connected', 'بدون اتصال واقعی به مرکز تلفن')}
          </small>
        </div>
        <Range value={range} set={setRange} />
      </div>
      <VoiceMetrics range={range} />
      <div className="split-2 voice-split">
        <section className="panel">
          <PanelHead
            title={t('Call volume', 'حجم تماس‌ها')}
            icon={Activity}
            action={
              <Pill tone="success">
                {n(94.9, 1)}% {t('answered', 'پاسخ')}
              </Pill>
            }
          />
          <Legend label={t('Calls', 'تماس‌ها')} />
          <Chart series={1} range={range} limit={[260, 600, 1500][range]} label={t('Calls', 'تماس‌ها')} />
        </section>
        <section className="panel voice-hero">
          <PanelHead title={t('AI voice receptionist', 'منشی تلفنی هوشمند')} icon={AudioLines} />
          <div className="row">
            <Avatar id={24} size={62} />
            <div>
              <h3>{l(getPerson(24).name)}</h3>
              <small>{l(voiceLanguages[w.voice.lang])}</small>
            </div>
            <Pill tone={w.voice.skills[0] ? 'info' : ''} dot>
              {w.voice.skills[0] ? t('Demo', 'نمایشی') : t('Off', 'خاموش')}
            </Pill>
          </div>
          <div className="ambient-wave" aria-hidden="true">
            {Array.from({ length: 56 }, (_, i) => (
              <i
                key={i}
                style={{
                  height: 15 + Math.abs(Math.sin(0.35 * i) * Math.sin(0.63 * i + 2)) * 80 + '%',
                  animationDelay: -i * 0.13 + 's',
                }}
              />
            ))}
          </div>
          <div className="stack tight">
            <Button onClick={() => open({ kind: 'voice-test' })}>
              <PhoneCall size={16} />
              {t('Simulate a call', 'شبیه‌سازی تماس')}
            </Button>
            <Button variant="outline" onClick={() => go('voice/receptionist')}>
              <Settings2 size={16} />
              {t('Configure receptionist', 'تنظیم منشی')}
            </Button>
          </div>
        </section>
      </div>
      <CallLog compact />
    </div>
  );
}
function Player({ call }: { call: Call }) {
  const { t, l, lang, fa, w, notify } = usePlatform();
  const audio = useRef<HTMLAudioElement>(null);
  const [seconds, setSeconds] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const current = useRef<{ lang: Lang; seconds: number; playing: boolean }>({
    lang,
    seconds: 0,
    playing: false,
  });
  const position = useRef(0);
  const stamps = call.sample[lang];
  const duration = stamps[stamps.length - 1];
  const speaker = getPerson(24);
  const customer = w.contacts.find((c) => c.id === call.contact)!;
  const index = Math.max(
    0,
    Math.min(call.sample.script.length - 1, stamps.findIndex((v) => v > seconds) - 1),
  );
  const failed = () =>
    notify(
      bi('Audio could not play. Try the play button again.', 'پخش صدا ممکن نشد. دوباره دکمه پخش را بزنید.'),
      true,
    );
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const before = current.current;
    const old = call.sample[before.lang];
    const i = Math.max(0, old.findIndex((v) => v > before.seconds) - 1);
    const ratio = Math.min(1, Math.max(0, (before.seconds - old[i]) / (old[i + 1] - old[i])));
    const start =
      before.seconds >= old[old.length - 1] ? 0 : stamps[i] + ratio * (stamps[i + 1] - stamps[i]);
    const resume = before.playing;
    current.current = { lang, seconds: start, playing: resume };
    position.current = start;
    el.src = '/audio/' + lang + call.id + '.mp3';
    const load = () => {
      el.currentTime = position.current;
      el.playbackRate = el.defaultPlaybackRate;
      setSeconds(position.current);
      if (resume) el.play().catch(() => setPlaying(false));
    };
    el.addEventListener('loadedmetadata', load);
    return () => el.removeEventListener('loadedmetadata', load);
  }, [lang, call, stamps]);
  function seek(value: number, play = false) {
    if (!audio.current) return;
    position.current = value;
    setSeconds(value);
    audio.current.currentTime = value;
    if (play) audio.current.play().catch(failed);
  }
  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) el.pause();
    else {
      if (seconds >= duration - 0.1) el.currentTime = 0;
      el.play().catch(failed);
    }
  };
  return (
    <div className="stack">
      <section className="panel recording">
        <PanelHead
          title={t('Call recording', 'ضبط مکالمه')}
          icon={AudioLines}
          action={<Pill tone="signature">{t('Synthetic audio', 'صدای شبیه‌سازی‌شده')}</Pill>}
        />
        <audio
          ref={audio}
          preload="metadata"
          onPlay={() => {
            setPlaying(true);
            current.current.playing = true;
          }}
          onPause={() => {
            setPlaying(false);
            current.current.playing = false;
          }}
          onTimeUpdate={(e) => {
            setSeconds(e.currentTarget.currentTime);
            current.current.seconds = e.currentTarget.currentTime;
          }}
          onEnded={() => setPlaying(false)}
        />
        <div className="audio-controls row" dir="ltr">
          <button
            className="play"
            aria-label={playing ? t('Pause', 'مکث') : t('Play', 'پخش')}
            onClick={toggle}
          >
            {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
          </button>
          <div className="waveform">
            {Array.from({ length: 76 }, (_, i) => (
              <i
                key={i}
                className={seconds / duration >= i / 76 ? 'elapsed' : ''}
                style={{ height: 11 + Math.abs(Math.sin(i * 3.7) * Math.cos(i * 0.17)) * 85 + '%' }}
              />
            ))}
            <input
              type="range"
              min={0}
              step={0.05}
              max={duration}
              value={Math.min(seconds, duration)}
              aria-label={t('Seek recording', 'جابه‌جایی در فایل ضبط‌شده')}
              onChange={(e) => seek(+e.target.value)}
            />
          </div>
          <button
            className="speed"
            onClick={() => {
              const rate = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
              setSpeed(rate);
              if (audio.current) {
                audio.current.defaultPlaybackRate = rate;
                audio.current.playbackRate = rate;
              }
            }}
          >
            {speed}×
          </button>
        </div>
        <div className="spread time-index" dir="ltr">
          <span>{timeLabel(seconds, fa)}</span>
          <span>{timeLabel(duration, fa)}</span>
        </div>
      </section>
      <section className="panel transcript">
        <PanelHead
          title={t('Speaker transcript', 'متن مکالمه به تفکیک گوینده')}
          icon={MessageSquareText}
          action={<Pill>{t('English', 'فارسی')}</Pill>}
        />
        <small>
          {t('Select a line to play from that point.', 'برای پخش از همان لحظه، یک بخش را انتخاب کنید.')}
        </small>
        <div className="stack tight">
          {call.sample.script.map((line, i) => (
            <button
              onClick={() => seek(stamps[i], true)}
              key={i}
              className={index === i && (playing || seconds > 0) ? 'speaking' : ''}
            >
              {i % 2 ? (
                <span className="initials">
                  <UserRound size={16} />
                </span>
              ) : (
                <Avatar id={24} size={33} />
              )}
              <div className="grow">
                <div className="spread">
                  <strong>
                    {i % 2 ? l(customer.name) : `${l(speaker.name)} · ${t('AI', 'هوش مصنوعی')}`}
                  </strong>
                  <small dir="ltr">{timeLabel(stamps[i], fa)}</small>
                </div>
                <p>{l(line)}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
function CallPage({ call }: { call: Call }) {
  const { t, l, w, n, go, open, can, send } = usePlatform();
  const customer = w.contacts.find((c) => c.id === call.contact)!;
  const assigned = w.tasks.find(
    (task) => task.contact === call.contact && task.title.en === call.action.en,
  );
  const score = call.score;
  const saved = w.logs.some((x) => x.contact === call.contact && x.detail.en === call.summary.en);
  return (
    <>
      <Button className="return-link" variant="text" onClick={() => go('voice/calls')}>
        <Arrow back size={16} />
        {t('All call samples', 'همه نمونه تماس‌ها')}
      </Button>
      <Heading
        title={l(call.subject)}
        sub={`${l(customer.name)} · ${l(customer.company)} · ${call.outgoing ? t('Outgoing', 'خروجی') : t('Incoming', 'ورودی')}`}
        action={
          <Button variant="outline" onClick={() => go('crm/' + customer.id)}>
            <ContactRound size={16} />
            {t('Customer profile', 'پرونده مشتری')}
          </Button>
        }
      />
      <div className="split-2 call-layout">
        <Player call={call} />
        <div className="stack">
          <section className="panel insight">
            <PanelHead
              title={t('AI analysis', 'تحلیل هوش مصنوعی')}
              icon={Sparkles}
              action={<Pill tone="signature">{t('Demo', 'نمایشی')}</Pill>}
            />
            <div className="stack">
              <div className="spread">
                <span>{t('Customer sentiment', 'احساس مشتری')}</span>
                <Sentiment call={call} />
              </div>
              <hr />
              {[
                [t('Summary', 'خلاصه تماس'), l(call.summary)],
                [t('Sales opportunity', 'فرصت فروش'), l(call.opportunity)],
                [t('Customer objection', 'دغدغه مشتری'), l(call.objection)],
                [t('Employee evaluation', 'ارزیابی کارمند'), l(call.quality)],
              ].map(([title, desc]) => (
                <div key={title}>
                  <h4>{title}</h4>
                  <p>{desc}</p>
                </div>
              ))}
              <div className="spread">
                <span>{t('Quality score', 'امتیاز کیفیت')}</span>
                <b dir="ltr">
                  {n(score)} / {n(100)}
                </b>
              </div>
              <div className="track">
                <i style={{ width: score + '%' }} />
              </div>
              <Button
                variant="outline"
                disabled={saved || !can('note')}
                onClick={() => send({ type: 'note', id: customer.id, note: call.summary })}
              >
                <FileText size={16} />
                {saved
                  ? t('Saved to customer', 'ذخیره‌شده در پرونده')
                  : t('Save summary to CRM', 'ذخیره خلاصه در CRM')}
              </Button>
            </div>
          </section>
          <section className="panel">
            <PanelHead title={t('Suggested follow-up', 'پیگیری پیشنهادی')} icon={ListPlus} />
            <div className="stack">
              <p>{l(call.action)}</p>
              <Button
                disabled={!can('assign') && !assigned}
                onClick={() =>
                  assigned
                    ? open({ kind: 'result', id: assigned.id })
                    : open({ kind: 'assign', contact: call.contact, title: call.action })
                }
              >
                {assigned ? t('View task', 'مشاهده کار') : t('Create follow-up', 'ثبت پیگیری')}
                <Arrow size={16} />
              </Button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
function Receptionist() {
  const { t, l, w, send, open, lang, can, go } = usePlatform();
  const [v, setV] = useState(w.voice);
  const disabled = !can('voice');
  const staff = w.team.find((s) => s.person === 24);
  return (
    <div className="stack">
      <DemoNote>
        {t(
          'These settings apply to the call simulator only. They do not answer, route or record real phone calls.',
          'تنظیمات فقط در شبیه‌ساز کاربرد دارند. هیچ تماس واقعی پاسخ داده، منتقل یا ضبط نمی‌شود.',
        )}
      </DemoNote>
      <div className="grid-2 receptionist">
        <div className="stack">
          <section className="panel stack">
            <div className="row">
              <Avatar id={24} size={64} />
              <div className="grow">
                <h3>{l(getPerson(24).name)}</h3>
                <small>{l(getPerson(24).title)}</small>
              </div>
              <Button
                className="sm"
                variant="outline"
                onClick={() =>
                  staff ? go('employee/' + staff.uid) : open({ kind: 'profile', person: 24 })
                }
              >
                {staff ? t('Workspace', 'فضای کار') : t('Profile', 'پروفایل')}
                <Arrow chevron size={14} />
              </Button>
            </div>
            <hr />
            <Field label={t('Answering language', 'زبان پاسخ‌گویی')}>
              <select
                value={v.lang}
                disabled={disabled}
                onChange={(e) => setV({ ...v, lang: +e.target.value })}
              >
                {voiceLanguages.map((label, i) => (
                  <option value={i} key={i}>
                    {l(label)}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label={t('English greeting', 'پیام خوش‌آمد فارسی')}
              hint={t(
                'Switch the interface language to edit the other greeting.',
                'برای ویرایش پیام انگلیسی، زبان رابط را تغییر دهید.',
              )}
            >
              <textarea
                value={l(v.greeting)}
                disabled={disabled}
                maxLength={500}
                onChange={(e) => setV({ ...v, greeting: { ...v.greeting, [lang]: e.target.value } })}
              />
            </Field>
            <div className="grid-2">
              <Field label={t('Transfer extension', 'داخلی کارشناس')}>
                <input
                  dir="ltr"
                  disabled={disabled}
                  value={v.transfer}
                  maxLength={8}
                  onChange={(e) => setV({ ...v, transfer: e.target.value })}
                />
              </Field>
              <Field label={t('Availability', 'زمان پاسخ‌گویی')}>
                <select
                  disabled={disabled}
                  value={v.hours}
                  onChange={(e) => setV({ ...v, hours: +e.target.value })}
                >
                  {schedules.map((label, i) => (
                    <option key={i} value={i}>
                      {l(label)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </section>
        </div>
        <section className="panel">
          <PanelHead title={t('Voice capabilities', 'قابلیت‌های منشی')} icon={AudioLines} />
          <div className="row-options">
            {voiceSkills.map((skill, i) => (
              <div className="spread" key={i}>
                <span>{l(skill)}</span>
                <Toggle
                  label={l(skill)}
                  disabled={disabled}
                  on={v.skills[i]}
                  change={() =>
                    setV({ ...v, skills: v.skills.map((enabled, j) => (i === j ? !enabled : enabled)) })
                  }
                />
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="row wrap">
        <Button
          disabled={disabled || !v.transfer.trim() || !v.greeting.en.trim() || !v.greeting.fa.trim()}
          onClick={() => send({ type: 'voice', voice: v })}
        >
          <Save size={16} />
          {t('Save settings', 'ذخیره تنظیمات')}
        </Button>
        <Button variant="outline" onClick={() => open({ kind: 'voice-test' })}>
          <PhoneCall size={16} />
          {t('Test saved settings', 'آزمایش تنظیمات ذخیره‌شده')}
        </Button>
      </div>
    </div>
  );
}
function Infrastructure() {
  const { t, n, open } = usePlatform();
  const nodes = [
    { name: 'SIP Trunk', icon: PhoneIncoming, id: 'sip' },
    { name: 'Issabel PBX', icon: Server, id: 'pbx' },
    { name: 'Asterisk', icon: Network, id: 'asterisk' },
    { name: 'RTP · AMI · ARI', icon: Waypoints, id: 'airoute' },
    { name: t('AI voice', 'منشی هوشمند'), icon: AudioLines, id: 'airoute' },
  ];
  return (
    <div className="stack loose">
      <section className="panel architecture">
        <PanelHead
          title={t('VoIP architecture', 'معماری ارتباطات تلفنی')}
          icon={Network}
          action={
            <Pill dot>
              {n(0)} {t('connected', 'اتصال واقعی')}
            </Pill>
          }
        />
        <div className="diagram">
          {nodes.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i}>
                <button onClick={() => open({ kind: 'connect', id: item.id })}>
                  <span className="tile-icon">
                    <Icon size={22} />
                  </span>
                  <strong>{item.name}</strong>
                  <ConnectionStatus id={item.id} />
                </button>
                {i < nodes.length - 1 && <Arrow size={18} />}
              </div>
            );
          })}
        </div>
        <div className="protocols">
          <span>
            <b>SIP</b>
            {t('Extensions & signaling', 'داخلی‌ها و سیگنالینگ')}
          </span>
          <span>
            <b>RTP</b>
            {t('Audio stream', 'جریان صوتی')}
          </span>
          <span>
            <b>AMI</b>
            {t('Manager events', 'رویدادهای مدیریتی')}
          </span>
          <span>
            <b>ARI</b>
            {t('Call control', 'کنترل تماس')}
          </span>
        </div>
        <DemoNote>
          {t(
            'Configured means settings have been saved. Simulated means sample traffic is enabled. There are no connected PBX servers or live media streams.',
            'تنظیم‌شده یعنی اطلاعات ذخیره شده است. شبیه‌سازی یعنی ترافیک نمونه فعال است. هیچ مرکز تلفن یا جریان صوتی واقعی متصل نیست.',
          )}
        </DemoNote>
      </section>
      <div className="team-grid">
        {infrastructure.map((svc) => (
          <ServiceCard key={svc.key} svc={svc} />
        ))}
      </div>
    </div>
  );
}
export function Voice() {
  const { path, go, t, open } = usePlatform();
  const i = Math.max(0, pages.indexOf(path[1]));
  if (path[1] === 'call' && calls[+path[2]]) return <CallPage call={calls[+path[2]]} key={path[2]} />;
  return (
    <>
      <Heading
        title={t('Voice intelligence', 'هوش صوتی')}
        sub={t(
          'AI voice employees, call intelligence and telephony management.',
          'کارمندان صوتی، تحلیل مکالمه و مدیریت زیرساخت تلفن.',
        )}
        action={
          <Button onClick={() => open({ kind: 'voice-test' })}>
            <PhoneCall size={17} />
            {t('Test call', 'تماس آزمایشی')}
          </Button>
        }
      />
      <Tabs value={i} set={(j) => go('voice/' + pages[j])} items={callTabs} />
      {i === 0 ? (
        <VoiceDashboard />
      ) : i === 1 ? (
        <CallLog />
      ) : i === 2 ? (
        <Receptionist />
      ) : (
        <Infrastructure />
      )}
    </>
  );
}
