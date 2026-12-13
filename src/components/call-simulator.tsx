'use client';
import { useRef, useState } from 'react';
import { AudioLines, Phone, RefreshCw, Volume2, Pause, UserRound } from 'lucide-react';
import { bi, getPerson, schedules, type Lang, type Text } from '@/lib/catalog';
import { scenarios, voiceLanguages } from '@/lib/calls';
import lines from '@/lib/voice-lines.json';
import { usePlatform } from './platform';
import { Arrow, Avatar, Button, DemoNote, Empty, Field, Modal, Pill } from './ui';

const prompts = ['q0', 'q1', 'q2'] as const;
const answers = ['a0', 'a1', 'a2'] as const;
export function TestCall() {
  const { t, l, w, lang, open, send, can, notify } = usePlatform();
  const [phase, setPhase] = useState(0);
  const [scenario, setScenario] = useState(0);
  const [saved, setSaved] = useState(false);
  const [override, setOverride] = useState<Lang | ''>('');
  const [playing, setPlaying] = useState('');
  const player = useRef<HTMLAudioElement>(null);
  const v = w.voice;
  const enabled = v.skills;
  const c = w.contacts.find((c) => c.id === 'c1')!;
  const caller = override || lang;
  const spoken = v.lang === 1 ? 'fa' : v.lang === 2 ? 'en' : enabled[1] ? caller : lang;
  const question = prompts[scenario];
  const answer = [enabled[2] && enabled[5], enabled[7], enabled[6]][scenario]
    ? answers[scenario]
    : 'fallback';
  const identified = enabled[3] && enabled[4];
  const staff = w.team.find((s) => s.person === 24);
  const available = enabled[0] && !staff?.paused;
  function play(key: keyof typeof lines, language: Lang) {
    const el = player.current;
    if (!el) return;
    const clip = language + '-' + key;
    if (playing === clip) {
      el.pause();
      setPlaying('');
      return;
    }
    el.src = `/audio/sim-${clip}.mp3`;
    el.play()
      .then(() => setPlaying(clip))
      .catch(() => notify(bi('Unable to play sample.', 'پخش نمونه ممکن نشد.'), true));
  }
  function line(key: keyof typeof lines, language: Lang, agent: boolean, custom?: Text) {
    const text = (custom ?? lines[key])[language];
    const hasRecording = text === lines[key][language];
    const active = playing === language + '-' + key;
    return (
      <div className="simulator-line">
        {agent ? (
          <Avatar id={24} size={34} />
        ) : (
          <span className="initials">
            <UserRound size={16} />
          </span>
        )}
        <div className="grow">
          <div className="spread">
            <strong>
              {agent ? l(getPerson(24).name) : identified ? l(c.name) : t('Caller', 'تماس‌گیرنده')}
            </strong>
            {hasRecording ? (
              <button
                className={'sim-play ' + (active ? 'active' : '')}
                onClick={() => play(key, language)}
              >
                {active ? <Pause size={13} /> : <Volume2 size={14} />}{' '}
                {active ? t('Pause', 'مکث') : t('Listen', 'پخش')}
              </button>
            ) : (
              <small>{t('Custom text · no audio', 'متن اختصاصی · بدون صدا')}</small>
            )}
          </div>
          <p dir={language === 'fa' ? 'rtl' : 'ltr'} lang={language}>
            {text}
          </p>
          {key === 'a2' && (
            <Pill tone="info">
              {t('Extension', 'داخلی')} {v.transfer}
            </Pill>
          )}
        </div>
      </div>
    );
  }
  return (
    <Modal
      title={t('Inbound call simulator', 'شبیه‌ساز تماس ورودی')}
      footer={
        <>
          <Button variant="outline" onClick={() => open(null)}>
            {t('Close', 'بستن')}
          </Button>
          {available &&
            (phase < 2 ? (
              <Button onClick={() => setPhase(phase + 1)}>
                <Phone size={16} />
                {phase === 0
                  ? t('Start simulation', 'شروع شبیه‌سازی')
                  : t('Simulate answer', 'پاسخ نمایشی')}
              </Button>
            ) : (
              <Button
                onClick={() => {
                  player.current?.pause();
                  setPhase(0);
                  setSaved(false);
                  setPlaying('');
                }}
              >
                <RefreshCw size={16} />
                {t('Restart', 'شروع مجدد')}
              </Button>
            ))}
        </>
      }
    >
      <div className="stack">
        <audio ref={player} onEnded={() => setPlaying('')} />
        <DemoNote>
          {t(
            'Scripted speech samples. No real calls or appointments are made.',
            'نمونه صوتی شبیه‌سازی‌شده است. هیچ تماس یا رزرو واقعی انجام نمی‌شود.',
          )}
        </DemoNote>
        {!available ? (
          <Empty>
            {t(
              'Enable incoming calls and resume the voice receptionist first.',
              'ابتدا پاسخ به تماس ورودی و فعالیت منشی تلفنی را فعال کنید.',
            )}
          </Empty>
        ) : (
          <>
            {phase === 0 ? (
              <>
                <div className="row">
                  <Avatar id={24} size={48} />
                  <div className="grow">
                    <h4>{l(getPerson(24).name)}</h4>
                    <small>
                      {l(voiceLanguages[v.lang])} · {l(schedules[v.hours])}
                    </small>
                  </div>
                  <AudioLines size={24} className="accent" />
                </div>
                <Field label={t('Scenario', 'سناریو')}>
                  <select value={scenario} onChange={(e) => setScenario(+e.target.value)}>
                    {scenarios.map((s, i) => (
                      <option key={i} value={i}>
                        {l(s)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t('Caller language', 'زبان تماس‌گیرنده')}>
                  <select value={caller} onChange={(e) => setOverride(e.target.value as Lang)}>
                    <option value="fa">{t('Persian', 'فارسی')}</option>
                    <option value="en">{t('English', 'انگلیسی')}</option>
                  </select>
                </Field>
              </>
            ) : (
              <>
                <div className="spread">
                  <span>{l(scenarios[scenario])}</span>
                  <Pill dot tone="info">
                    {t('Simulation', 'شبیه‌سازی')}
                  </Pill>
                </div>
                {line('greet', spoken, true, v.greeting)}
                {line(question, caller, false)}
                {phase === 2 && (
                  <>
                    {line(answer, spoken, true)}
                    {identified && enabled[8] && (
                      <Button
                        variant="outline"
                        disabled={saved || !can('note')}
                        onClick={() => {
                          const note = bi(
                            lines[question].en + ' · ' + lines[answer].en,
                            lines[question].fa + ' · ' + lines[answer].fa,
                          );
                          if (send({ type: 'note', id: c.id, note })) setSaved(true);
                        }}
                      >
                        {saved ? t('Saved', 'ذخیره شد') : t('Log summary in CRM', 'ثبت خلاصه در CRM')}
                      </Button>
                    )}
                    {identified && enabled[9] && (
                      <Button
                        variant="text"
                        disabled={!can('assign')}
                        onClick={() => open({ kind: 'assign', contact: c.id, title: scenarios[scenario] })}
                      >
                        {t('Create CRM follow-up', 'ایجاد پیگیری در CRM')}
                        <Arrow size={16} />
                      </Button>
                    )}
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
