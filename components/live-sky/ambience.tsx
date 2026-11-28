"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { crossfadeFor, fadeCurves, segmentsUntil } from "@/lib/ambience-loop";

const LEVEL = 0.5; // master volume while playing
const FADE_UP = 2; // seconds, on start
const FADE_DOWN = 1.2; // seconds, on stop
const LOOK_AHEAD = 6; // seconds of loop scheduled ahead of the clock
const TICK_MS = 1000;
const { fadeIn: FADE_IN, fadeOut: FADE_OUT } = fadeCurves();

type Engine = {
  ctx: AudioContext;
  master: GainNode;
  buffer?: AudioBuffer;
  loading?: Promise<AudioBuffer>;
  sources: Set<AudioBufferSourceNode>;
  next: number; // when the next copy of the track starts, in ctx time
  tick?: ReturnType<typeof setInterval>;
  halt?: ReturnType<typeof setTimeout>;
};

/**
 * The footer's Ambience: a quiet, seamless loop of the ambience track. Nothing loads until
 * the first tap (which also creates the AudioContext, as browsers require). The track is
 * fetched and decoded once, then played as overlapping copies with an equal-power
 * crossfade at each seam, scheduled a few seconds ahead. It fades up over 2s and down
 * over 1.2s. If the track can't load it simply stays off.
 */
export function useAmbience(src: string): { on: boolean; loading: boolean; toggle(): void } {
  const [on, setOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const engine = useRef<Engine | null>(null);
  const want = useRef(false);

  const schedule = useCallback((e: Engine) => {
    const buffer = e.buffer;
    if (!buffer) return;
    const d = buffer.duration;
    const x = crossfadeFor(d);
    const { starts, next } = segmentsUntil(e.next, d, x, e.ctx.currentTime + LOOK_AHEAD);
    for (const at of starts) {
      const source = e.ctx.createBufferSource();
      source.buffer = buffer;
      const gain = e.ctx.createGain();
      // The first copy comes in under the master fade; every later one crossfades in.
      if (e.sources.size === 0) gain.gain.setValueAtTime(1, at);
      else gain.gain.setValueCurveAtTime(FADE_IN, at, x);
      gain.gain.setValueCurveAtTime(FADE_OUT, at + d - x, x);
      source.connect(gain).connect(e.master);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        e.sources.delete(source);
      };
      source.start(at);
      source.stop(at + d);
      e.sources.add(source);
    }
    e.next = next;
  }, []);

  const rampTo = (e: Engine, value: number, seconds: number) => {
    const now = e.ctx.currentTime;
    const g = e.master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(value, now + seconds);
  };

  const start = useCallback(async () => {
    want.current = true;
    setOn(true);
    try {
      let e = engine.current;
      if (!e) {
        const ctx = new AudioContext();
        const master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        e = engine.current = { ctx, master, sources: new Set(), next: 0 };
      }
      const resumed = e.ctx.resume(); // inside the tap, before any await
      if (!e.buffer) {
        setLoading(true);
        const ctx = e.ctx;
        e.loading ??= fetch(src)
          .then((res) => {
            if (!res.ok) throw new Error(`ambience: ${res.status}`);
            return res.arrayBuffer();
          })
          .then((data) => ctx.decodeAudioData(data));
        try {
          e.buffer = await e.loading;
        } finally {
          e.loading = undefined;
          setLoading(false);
        }
      }
      await resumed;
      if (!want.current) return; // turned off again while it loaded

      clearTimeout(e.halt);
      e.halt = undefined;
      rampTo(e, LEVEL, FADE_UP);
      if (e.sources.size === 0) {
        e.next = e.ctx.currentTime + 0.05;
        schedule(e);
        const live = e;
        e.tick = setInterval(() => schedule(live), TICK_MS);
      }
    } catch {
      want.current = false;
      setOn(false);
      setLoading(false);
    }
  }, [src, schedule]);

  const stop = useCallback(() => {
    want.current = false;
    setOn(false);
    const e = engine.current;
    if (!e || e.sources.size === 0) return; // still loading: start() sees `want` and stops
    rampTo(e, 0, FADE_DOWN);
    clearTimeout(e.halt);
    e.halt = setTimeout(() => {
      clearInterval(e.tick);
      e.tick = undefined;
      for (const s of e.sources) {
        try {
          s.stop();
        } catch {}
      }
      e.sources.clear();
      void e.ctx.suspend();
    }, FADE_DOWN * 1000 + 100);
  }, []);

  const toggle = useCallback(() => {
    if (want.current) stop();
    else void start();
  }, [start, stop]);

  useEffect(
    () => () => {
      const e = engine.current;
      if (!e) return;
      clearInterval(e.tick);
      clearTimeout(e.halt);
      for (const s of e.sources) {
        try {
          s.stop();
        } catch {}
      }
      void e.ctx.close();
      engine.current = null;
    },
    [],
  );

  return { on, loading, toggle };
}

type Ambience = ReturnType<typeof useAmbience>;
const AmbienceContext = createContext<Ambience | null>(null);

/** One player for the whole site, in the root layout, so the music keeps going from page to page. */
export function AmbienceProvider({ src, children }: { src: string; children: ReactNode }) {
  const ambience = useAmbience(src);
  return <AmbienceContext.Provider value={ambience}>{children}</AmbienceContext.Provider>;
}

export function useSiteAmbience(): Ambience {
  const ambience = useContext(AmbienceContext);
  if (!ambience) throw new Error("useSiteAmbience must be used within AmbienceProvider");
  return ambience;
}
