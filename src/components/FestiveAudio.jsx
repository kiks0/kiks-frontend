import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Volume2, VolumeX } from 'lucide-react';

const MUTE_STORAGE_KEY = 'kiks_festive_audio_muted';
const AUDIO_SRC = '/christmas-ambience.mp3';
const TARGET_VOLUME = 0.65;

/**
 * Lightweight MP3 Background Christmas Audio + Luxury Mute Toggle:
 * - Uses native HTML5 <audio> (`preload="none"`, `loop`) so there is zero Web Audio CPU load.
 * - Starts smoothly on the visitor's first interaction unless muted (`localStorage`).
 * - Pauses automatically on tab switch, lifts above the Cookie Banner on mobile, and disables on /admin.
 */
const FestiveAudio = () => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [mobileBottomOffset, setMobileBottomOffset] = useState(null);

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const isAdminRef = useRef(isAdmin);
  isAdminRef.current = isAdmin;

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const audioRef = useRef(null);
  const fadeRafRef = useRef(0);
  const isStartingRef = useRef(false);
  const hasUnlockedRef = useRef(false);

  const stopFade = () => {
    if (fadeRafRef.current) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = 0;
    }
  };

  const getAudio = () => {
    if (!audioRef.current) {
      const el = new Audio(AUDIO_SRC);
      el.loop = true;
      el.preload = 'none';
      el.volume = 0;
      el.setAttribute('playsinline', '');
      el.addEventListener('ended', () => {
        if (!el.loop) setIsPlaying(false);
      });
      el.addEventListener('error', () => {
        setIsPlaying(false);
      });
      audioRef.current = el;
    }
    return audioRef.current;
  };

  const fadeVolumeTo = (el, target, durationMs = 600, onDone) => {
    stopFade();
    const startVol = el.volume;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      el.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * t));
      if (t < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      } else {
        fadeRafRef.current = 0;
        onDone?.();
      }
    };
    fadeRafRef.current = requestAnimationFrame(step);
  };

  const pausePlayback = () => {
    isStartingRef.current = false;
    stopFade();
    const el = audioRef.current;
    if (el && !el.paused) {
      el.pause();
    }
    setIsPlaying(false);
  };

  const startPlayback = async () => {
    if (isAdminRef.current || isMutedRef.current || document.hidden) return;
    const el = getAudio();
    if (!el.paused) {
      stopFade();
      fadeVolumeTo(el, TARGET_VOLUME, 400);
      setIsPlaying(true);
      return;
    }
    if (isAdminRef.current || isMutedRef.current || document.hidden || isStartingRef.current) return;
    isStartingRef.current = true;
    try {
      const el = getAudio();
      if (!el.paused) {
        stopFade();
        fadeVolumeTo(el, TARGET_VOLUME, 400);
        setIsPlaying(true);
        return;
      }
      el.volume = 0;
      await el.play();
      fadeVolumeTo(el, TARGET_VOLUME, 700);
      if (isMutedRef.current || isAdminRef.current || document.hidden) {
        el.pause();
        return;
      }
      hasUnlockedRef.current = true;
      fadeVolumeTo(el, TARGET_VOLUME, 650);
      setIsPlaying(true);
    } catch {
      // Browser autoplay policy waiting for a valid user gesture
    } finally {
      isStartingRef.current = false;
    }
  };

  useEffect(() => {
    const handleFirstInteraction = (e) => {
      if (hasUnlockedRef.current || isPlayingRef.current || isMutedRef.current || isAdminRef.current) return;
      if (e?.target?.closest?.('[data-kiks-audio-toggle="true"]')) return;
      if (isPlayingRef.current || isMutedRef.current || isAdminRef.current) return;
      startPlayback();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pausePlayback();
      } else if (!isMutedRef.current && !isAdminRef.current) {
        startPlayback();
      }
    };

    window.addEventListener('click', handleFirstInteraction, { passive: true });
    window.addEventListener('touchend', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchend', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopFade();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isAdmin) {
      pausePlayback();
    } else if (!isMuted && !isPlaying && audioRef.current) {
      startPlayback();
    }
  }, [isAdmin]);

  // On mobile viewports, lift pill above Cookie Banner so "I Accept" is never blocked
  useEffect(() => {
    const updateOffset = () => {
      if (window.innerWidth >= 768) {
        setMobileBottomOffset(null);
        return;
      }
      const banner = document.querySelector('[data-kiks-cookie-banner="true"]');
      if (banner && banner.offsetHeight > 0) {
        setMobileBottomOffset(banner.offsetHeight + 14);
      } else {
        setMobileBottomOffset(null);
      }
    };

    updateOffset();
    const observer = new MutationObserver(updateOffset);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', updateOffset, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateOffset);
    };
  }, []);

  const handleToggleSound = (e) => {
    e.stopPropagation();

    if (!isMuted && !isPlaying) {
      startPlayback();
      return;
    }

    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, nextMuted ? '1' : '0');
    } catch {
      // Ignore storage errors in private browsing
    }

    if (nextMuted) {
      pausePlayback();
    } else {
      startPlayback();
    }
  };

  if (isAdmin) return null;

  return (
    <button
      type="button"
      data-no-snow="true"
      data-kiks-audio-toggle="true"
      onClick={handleToggleSound}
      aria-label={isMuted ? 'Unmute Christmas background music' : 'Mute Christmas background music'}
      title={isMuted ? 'Turn on Christmas Audio' : 'Mute Christmas Audio'}
      style={mobileBottomOffset ? { bottom: `${mobileBottomOffset}px` } : undefined}
      className="fixed bottom-5 left-5 md:bottom-8 md:left-8 z-[99995] flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-black/15 text-black shadow-lg hover:bg-black hover:text-white hover:border-black transition-all duration-300 cursor-pointer group"
    >
      {isMuted || !isPlaying ? (
        <VolumeX size={14} strokeWidth={1.6} className="shrink-0" />
      ) : (
        <Volume2 size={14} strokeWidth={1.6} className="shrink-0" />
      )}
      <span className="text-[8px] md:text-[9px] font-bold tracking-[0.22em] uppercase whitespace-nowrap">
        {isMuted ? 'Sound Off' : isPlaying ? 'Xmas Audio' : 'Play Xmas'}
      </span>
      {!isMuted && isPlaying && (
        <span className="flex items-end gap-[2px] h-2.5 ml-0.5" aria-hidden="true">
          <span className="w-[2px] h-1.5 bg-current rounded-full animate-pulse" />
          <span className="w-[2px] h-2.5 bg-current rounded-full animate-pulse [animation-delay:180ms]" />
          <span className="w-[2px] h-1 bg-current rounded-full animate-pulse [animation-delay:340ms]" />
        </span>
      )}
    </button>
  );
};

export default FestiveAudio;
