import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Volume2, VolumeX } from 'lucide-react';

const MUTE_STORAGE_KEY = 'kiks_festive_audio_muted';
const CUSTOM_AUDIO_PATH = '/christmas-ambience.mp3';

const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// Curated public-domain Jingle Bells instrumental arrangement (C Major, 4/4 time)
// Format: [melodyMidi | null, bassMidi | null, padChordMidis | null, durationBeats]
const SCORE_STEPS = [
  // Chorus: "Jingle bells, jingle bells, jingle all the way"
  [76, 48, [60, 64, 67], 1.0], // E5 over C maj
  [76, null, null, 1.0],       // E5
  [76, 55, null, 2.0],         // E5

  [76, 48, [60, 64, 67], 1.0], // E5
  [76, null, null, 1.0],       // E5
  [76, 55, null, 2.0],         // E5

  [76, 48, [60, 64, 67], 1.0], // E5
  [79, null, null, 1.0],       // G5
  [72, 55, null, 1.5],         // C5
  [74, null, null, 0.5],       // D5
  [76, 48, [60, 64, 67], 4.0], // E5

  // "Oh what fun it is to ride in a one-horse open sleigh"
  [77, 41, [60, 65, 69], 1.0], // F5 over F maj
  [77, null, null, 1.0],       // F5
  [77, 53, null, 1.5],         // F5
  [77, null, null, 0.5],       // F5

  [77, 48, [60, 64, 67], 1.0], // F5 over C maj
  [76, null, null, 1.0],       // E5
  [76, 55, null, 1.0],         // E5
  [76, null, null, 0.5],       // E5
  [76, null, null, 0.5],       // E5

  [76, 50, [62, 66, 69], 1.0], // E5 over D7
  [74, null, null, 1.0],       // D5
  [74, 57, null, 1.0],         // D5
  [76, null, null, 1.0],       // E5
  [74, 43, [59, 62, 67], 2.0], // D5 over G7
  [79, 55, null, 2.0],         // G5

  // Chorus reprise ending: "...one-horse open sleigh!"
  [76, 48, [60, 64, 67], 1.0], // E5 over C maj
  [76, null, null, 1.0],       // E5
  [76, 55, null, 2.0],         // E5

  [76, 48, [60, 64, 67], 1.0], // E5
  [76, null, null, 1.0],       // E5
  [76, 55, null, 2.0],         // E5

  [76, 48, [60, 64, 67], 1.0], // E5
  [79, null, null, 1.0],       // G5
  [72, 55, null, 1.5],         // C5
  [74, null, null, 0.5],       // D5
  [76, 48, [60, 64, 67], 4.0], // E5

  [77, 41, [60, 65, 69], 1.0], // F5 over F maj
  [77, null, null, 1.0],       // F5
  [77, 53, null, 1.5],         // F5
  [77, null, null, 0.5],       // F5

  [77, 48, [60, 64, 67], 1.0], // F5 over C maj
  [76, null, null, 1.0],       // E5
  [76, 55, null, 1.0],         // E5
  [76, null, null, 0.5],       // E5
  [76, null, null, 0.5],       // E5

  [79, 43, [59, 62, 65], 1.0], // G5 over G7
  [79, null, null, 1.0],       // G5
  [77, 55, null, 1.0],         // F5
  [74, null, null, 1.0],       // D5
  [72, 48, [60, 64, 67], 4.0], // C5 resolving rest

  // Verse: "Dashing through the snow, in a one-horse open sleigh..."
  [67, 48, [60, 64, 67], 1.0], // G4 over C maj
  [76, null, null, 1.0],       // E5
  [74, 55, null, 1.0],         // D5
  [72, null, null, 1.0],       // C5
  [67, 48, [60, 64, 67], 3.0], // G4
  [67, null, null, 0.5],       // G4
  [67, 55, null, 0.5],         // G4

  [67, 48, [60, 64, 67], 1.0], // G4
  [76, null, null, 1.0],       // E5
  [74, 55, null, 1.0],         // D5
  [72, null, null, 1.0],       // C5
  [69, 41, [60, 65, 69], 4.0], // A4 over F maj

  [69, 41, [60, 65, 69], 1.0], // A4
  [77, null, null, 1.0],       // F5
  [76, 53, null, 1.0],         // E5
  [74, null, null, 1.0],       // D5
  [71, 43, [59, 62, 65], 4.0], // B4 over G7

  [79, 43, [59, 62, 65], 1.0], // G5
  [79, null, null, 1.0],       // G5
  [77, 55, null, 1.0],         // F5
  [74, null, null, 1.0],       // D5
  [76, 48, [60, 64, 67], 4.0], // E5 over C maj

  [67, 48, [60, 64, 67], 1.0], // G4
  [76, null, null, 1.0],       // E5
  [74, 55, null, 1.0],         // D5
  [72, null, null, 1.0],       // C5
  [67, 48, [60, 64, 67], 3.0], // G4
  [67, null, null, 0.5],       // G4
  [67, 55, null, 0.5],         // G4

  [67, 48, [60, 64, 67], 1.0], // G4
  [76, null, null, 1.0],       // E5
  [74, 55, null, 1.0],         // D5
  [72, null, null, 1.0],       // C5
  [69, 41, [60, 65, 69], 4.0], // A4 over F maj

  [69, 41, [60, 65, 69], 1.0], // A4
  [77, null, null, 1.0],       // F5
  [76, 53, null, 1.0],         // E5
  [74, null, null, 1.0],       // D5
  [79, 48, [60, 64, 67], 1.0], // G5 over C maj
  [79, null, null, 1.0],       // G5
  [79, 55, null, 1.0],         // G5
  [79, null, null, 0.5],       // G5
  [79, null, null, 0.5],       // G5

  [81, 43, [59, 62, 65], 1.0], // A5 over G7
  [79, null, null, 1.0],       // G5
  [77, 55, null, 1.0],         // F5
  [74, null, null, 1.0],       // D5
  [72, 48, [60, 64, 67], 4.0], // C5 resolving rest

  [null, null, null, 2.0],     // Gentle breathing pause before loop
];

const BEAT_SECONDS = 0.48; // Warm festive ~125 BPM instrumental pace

/**
 * Soft Background Christmas Music Loop + Luxury Mute Toggle:
 * - Plays `/christmas-ambience.mp3` if placed inside `public/`, or automatically plays
 *   a warm felt-piano & celesta Christmas Eve arrangement generated locally via Web Audio API.
 * - Starts on the user's first page interaction unless muted (`localStorage`).
 * - Automatically pauses on tab switch and stays completely disabled on `/admin`.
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

  const audioElRef = useRef(null);
  const hasCustomMp3Ref = useRef(false);
  const ctxRef = useRef(null);
  const warmthFilterRef = useRef(null);
  const masterGainRef = useRef(null);
  const stepIndexRef = useRef(0);
  const nextNoteTimeRef = useRef(0);
  const schedulerIdRef = useRef(null);

  const scheduleVoice = (ctx, destination, freq, startTime, durationSec, peakGain, isPad = false) => {
    if (!ctx || !destination) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();

    if (isPad) {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 1.002, startTime);

      const padMix = ctx.createGain();
      padMix.gain.value = 0.22;
      osc2.connect(padMix);
      padMix.connect(env);
      osc1.connect(env);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.8, durationSec * 0.35));
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.9);
      env.connect(destination);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + durationSec + 1.05);
      osc2.stop(startTime + durationSec + 1.05);
      return;
    }

    // Warm felt-piano + boutique celesta timbre
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.14, startTime);
    osc2Gain.gain.exponentialRampToValueAtTime(0.015, startTime + Math.min(0.95, durationSec));
    osc2.connect(osc2Gain);
    osc2Gain.connect(env);
    osc1.connect(env);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.022);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.36, startTime + 0.34);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 1.35);
    env.connect(destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + durationSec + 1.5);
    osc2.stop(startTime + durationSec + 1.5);
  };

  const ensureSynthGraph = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;

      const warmthFilter = ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.value = 1580;
      warmthFilter.Q.value = 0.65;

      // Soft boutique room echo network
      const delayL = ctx.createDelay(1.0);
      const delayR = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.29;
      delayR.delayTime.value = 0.41;

      const feedbackL = ctx.createGain();
      const feedbackR = ctx.createGain();
      feedbackL.gain.value = 0.24;
      feedbackR.gain.value = 0.22;

      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 1080;

      const wetMix = ctx.createGain();
      wetMix.gain.value = 0.32;

      warmthFilter.connect(master);

      warmthFilter.connect(delayL);
      warmthFilter.connect(delayR);
      delayL.connect(feedbackL);
      feedbackL.connect(delayR);
      delayR.connect(feedbackR);
      feedbackR.connect(delayL);

      delayL.connect(wetFilter);
      delayR.connect(wetFilter);
      wetFilter.connect(wetMix);
      wetMix.connect(master);

      master.connect(ctx.destination);

      ctxRef.current = ctx;
      warmthFilterRef.current = warmthFilter;
      masterGainRef.current = master;
    }

    return ctxRef.current;
  };

  const pausePlayback = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    if (schedulerIdRef.current) {
      window.clearInterval(schedulerIdRef.current);
      schedulerIdRef.current = null;
    }
    if (ctxRef.current && ctxRef.current.state === 'running') {
      const now = ctxRef.current.currentTime;
      const master = masterGainRef.current;
      if (master) {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.18);
      }
      ctxRef.current.suspend().catch(() => {});
    }
    setIsPlaying(false);
  };

  const startPlayback = async () => {
    if (isAdminRef.current || isMutedRef.current || document.hidden) return;

    // 1. Optional custom MP3 if user placed /public/christmas-ambience.mp3
    if (hasCustomMp3Ref.current && audioElRef.current) {
      if (!audioElRef.current.paused) return;
      try {
        audioElRef.current.volume = 0.42;
        await audioElRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        return;
      }
    }

    // 2. Built-in warm Web Audio Christmas loop
    const ctx = ensureSynthGraph();
    if (!ctx) return;

    if (ctx.state === 'running' && isPlayingRef.current && schedulerIdRef.current) {
      return;
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return;
      }
    }

    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const master = masterGainRef.current;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.linearRampToValueAtTime(0.84, now + 1.1);

    if (nextNoteTimeRef.current < now) {
      nextNoteTimeRef.current = now + 0.08;
    }

    if (!schedulerIdRef.current) {
      schedulerIdRef.current = window.setInterval(() => {
        const c = ctxRef.current;
        const dest = warmthFilterRef.current;
        if (!c || !dest || isMutedRef.current || isAdminRef.current || document.hidden) return;
        if (c.state !== 'running') return;

        while (nextNoteTimeRef.current < c.currentTime + 0.9) {
          const [melodyMidi, bassMidi, chordMidis, beats] = SCORE_STEPS[stepIndexRef.current];
          const dur = beats * BEAT_SECONDS;
          const t = nextNoteTimeRef.current;

          if (melodyMidi !== null) {
            scheduleVoice(c, dest, midiToFreq(melodyMidi), t, dur, 0.18, false);
          }
          if (bassMidi !== null) {
            scheduleVoice(c, dest, midiToFreq(bassMidi), t, dur * 1.45, 0.115, false);
          }
          if (Array.isArray(chordMidis)) {
            for (let k = 0; k < chordMidis.length; k++) {
              scheduleVoice(c, dest, midiToFreq(chordMidis[k]), t, BEAT_SECONDS * 4.2, 0.032, true);
            }
          }

          stepIndexRef.current = (stepIndexRef.current + 1) % SCORE_STEPS.length;
          nextNoteTimeRef.current += dur;
        }
      }, 150);
    }

    setIsPlaying(true);
  };

  useEffect(() => {
    let active = true;

    // Check safely if a custom MP3 file exists in /public without triggering Vite HTML fallback
    fetch(CUSTOM_AUDIO_PATH, { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        if (active && res.ok && ct.startsWith('audio/')) {
          hasCustomMp3Ref.current = true;
          const el = new Audio(CUSTOM_AUDIO_PATH);
          el.loop = true;
          el.preload = 'none';
          audioElRef.current = el;
        }
      })
      .catch(() => {});

    const handleFirstInteraction = (e) => {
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

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      active = false;
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      pausePlayback();
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
      audioElRef.current = null;
    };
  }, []);

  // Immediately stop audio on /admin, resume cleanly when leaving /admin (if unmuted)
  useEffect(() => {
    if (isAdmin) {
      pausePlayback();
    } else if (!isMuted && !isPlaying) {
      if (ctxRef.current && ctxRef.current.state === 'suspended') {
        startPlayback();
      }
    }
  }, [isAdmin]);

  const handleToggleSound = (e) => {
    e.stopPropagation();

    // If audio is unmuted in preference but waiting for first gesture, clicking the pill starts it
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
      // Ignore storage failures in private browsing
    }

    if (nextMuted) {
      pausePlayback();
    } else {
      startPlayback();
    }
  };

  // On mobile viewports, smoothly lift audio pill above Cookie Banner so "I Accept" is never blocked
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
