import { useEffect } from 'react';

export function Intro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timeout = window.setTimeout(onDone, 3040);
    window.addEventListener('keydown', onDone, { once: true });
    window.addEventListener('pointerdown', onDone, { once: true });
    window.addEventListener('focusin', onDone, { once: true });
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('keydown', onDone);
      window.removeEventListener('pointerdown', onDone);
      window.removeEventListener('focusin', onDone);
    };
  }, [onDone]);
  return (
    <div className="opening fixed inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="orbit"><i /><i /></div>
    </div>
  );
}
