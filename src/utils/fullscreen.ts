import { useCallback, useEffect, useState } from 'react';

export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );

  const isSupported =
    typeof document !== 'undefined' &&
    typeof document.documentElement.requestFullscreen === 'function' &&
    document.fullscreenEnabled !== false;

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = useCallback(async (): Promise<{ ok: boolean; active: boolean }> => {
    if (!isSupported) {
      return { ok: false, active: false };
    }
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return { ok: true, active: false };
      } else {
        await document.documentElement.requestFullscreen();
        return { ok: true, active: true };
      }
    } catch {
      return { ok: false, active: Boolean(document.fullscreenElement) };
    }
  }, [isSupported]);

  return { isFullscreen, isSupported, toggleFullscreen };
}
