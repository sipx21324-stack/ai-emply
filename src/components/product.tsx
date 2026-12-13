'use client';
import { usePlatform } from './platform';
import { Landing } from './landing';
import { Console } from './console';
import { Dialogs } from './dialogs';

export default function Product() {
  const { path, modal, ready, t } = usePlatform();
  return (
    <>
      {path[0] === 'home' ? (
        <Landing />
      ) : ready ? (
        <Console />
      ) : (
        <div role="status" className="loading-screen">
          <i />
          {t('Preparing your workspace…', 'در حال آماده‌سازی فضای کاری…')}
        </div>
      )}
      {modal && <Dialogs key={modal.kind} />}
    </>
  );
}
