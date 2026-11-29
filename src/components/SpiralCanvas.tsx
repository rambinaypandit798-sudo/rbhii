import { useEffect, useRef, type RefObject } from "react";

export function SpiralCanvas({ audioRef, active }: { audioRef: RefObject<HTMLAudioElement | null>; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activity = useRef(active);
  useEffect(() => { activity.current = active; }, [active]);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    let analyser: AnalyserNode | undefined;
    let audioContext: AudioContext | undefined;
    let frame = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colors = getComputedStyle(canvas);
    const cyan = colors.getPropertyValue('--hud-cyan').trim();
    const gold = colors.getPropertyValue('--hud-gold').trim();
    const bins = new Uint8Array(128);
    const resize = () => { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; };
    const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
    const draw = (time: number) => {
      const stream = audioRef.current?.srcObject;
      if (!analyser && stream instanceof MediaStream) {
        audioContext = new AudioContext(); analyser = audioContext.createAnalyser(); analyser.fftSize = 256;
        audioContext.createMediaStreamSource(stream).connect(analyser);
      }
      analyser?.getByteFrequencyData(bins);
      const energy = analyser ? bins.reduce((a, b) => a + b, 0) / (bins.length * 255) : 0;
      context.clearRect(0, 0, canvas.width, canvas.height);
      const scale = Math.min(canvas.width, canvas.height) / 45;
      const t = reduced ? 0 : time * .00009;
      for (let i = 1; i < 460; i++) {
        const r = Math.sqrt(i) * scale * (1 + energy * .8);
        const a = i * Math.PI * (3 - Math.sqrt(5)) + t;
        context.globalAlpha = (activity.current ? .28 : .07) + energy * .55;
        context.fillStyle = i % 7 === 0 ? gold : cyan;
        context.shadowColor = context.fillStyle; context.shadowBlur = 5 + energy * 20;
        context.beginPath(); context.arc(canvas.width / 2 + Math.cos(a) * r, canvas.height * .42 + Math.sin(a) * r, 1.1 + energy * 2, 0, Math.PI * 2); context.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); void audioContext?.close(); };
  }, [audioRef]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />;
}