import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ChevronLeft, CircleAlert, Cpu, RotateCcw, Sparkles, Square, Terminal, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const answers = [
  { value: 0, label: "Ya", glyph: "01" },
  { value: 1, label: "Tidak", glyph: "02" },
  { value: 2, label: "Tidak Tahu", glyph: "03" },
  { value: 3, label: "Mungkin", glyph: "04" },
  { value: 4, label: "Mungkin Tidak", glyph: "05" },
];

type GameState = "idle" | "playing" | "result";
type GameData = {
  sessionId: string;
  question: string;
  step: number;
  progress: number;
  isWin: boolean;
  result: { name: string; description: string; photo: string | null } | null;
};

export default function Home() {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [game, setGame] = useState<GameData | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const motionInitial = prefersReducedMotion ? false : undefined;
  const motionTransition = prefersReducedMotion ? { duration: 0 } : undefined;

  const start = trpc.akinator.start.useMutation({
    onSuccess: (data) => {
      setGame(data);
      setGameState("playing");
      setIsBusy(false);
    },
    onError: (error) => {
      setIsBusy(false);
      toast.error(error.message || "Sistem gagal memulai permainan.");
    },
  });

  const answer = trpc.akinator.answer.useMutation({
    onSuccess: (data) => {
      setGame(data);
      setIsBusy(false);
      if (data.isWin) setGameState("result");
    },
    onError: (error) => {
      setIsBusy(false);
      toast.error(error.message || "Jawaban tidak dapat diproses.");
    },
  });

  const back = trpc.akinator.back.useMutation({
    onSuccess: (data) => {
      setGame(data);
      setIsBusy(false);
    },
    onError: (error) => {
      setIsBusy(false);
      toast.error(error.message || "Tidak bisa kembali ke pertanyaan sebelumnya.");
    },
  });

  const stop = trpc.akinator.stop.useMutation({
    onSuccess: () => {
      setGame(null);
      setGameState("idle");
      setIsBusy(false);
    },
    onError: (error) => {
      setIsBusy(false);
      toast.error(error.message || "Sesi gagal dihentikan.");
    },
  });

  const startGame = () => {
    setIsBusy(true);
    start.mutate();
  };

  const submitAnswer = (value: number) => {
    if (!game || isBusy) return;
    setIsBusy(true);
    answer.mutate({ sessionId: game.sessionId, answer: value });
  };

  const goBack = () => {
    if (!game || isBusy) return;
    if (game.step === 0) {
      toast.info("Ini sudah menjadi pertanyaan pertama.");
      return;
    }
    setIsBusy(true);
    back.mutate({ sessionId: game.sessionId });
  };

  const stopGame = () => {
    if (!game || isBusy) return;
    setIsBusy(true);
    stop.mutate({ sessionId: game.sessionId });
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#050608] text-[#f5f7f8] selection:bg-[#b7ff3c] selection:text-[#050608]">
      <div className="noise-layer" aria-hidden="true" />
      <header className="relative z-10 mx-auto flex w-full max-w-[1400px] items-center justify-between px-5 py-6 sm:px-8 lg:px-12">
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-white/80">
          <span className="brand-mark"><Cpu size={16} strokeWidth={2.5} /></span>
          <span>mrzkyzdnii-akinator</span>
        </div>
        <div className="hidden items-center gap-4 font-mono text-[10px] uppercase tracking-[0.22em] text-white/35 sm:flex">
          <span>NODE_07</span><span className="h-1 w-1 rounded-full bg-[#b7ff3c]" /><span>STATUS: ONLINE</span>
        </div>
      </header>

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 pb-12 sm:px-8 lg:px-12">
        <AnimatePresence mode="wait">
          {gameState === "idle" && (
            <motion.section key="landing" initial={motionInitial ?? { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={prefersReducedMotion ? undefined : { opacity: 0, y: -18 }} transition={motionTransition} className="grid min-h-[calc(100vh-104px)] items-center gap-12 pb-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-20">
              <div className="max-w-3xl">
                <div className="mb-8 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-[#b7ff3c]"><span className="status-dot" /> mrzkyzdnii-akinator <span className="text-white/30">//</span> Protocol // Guessing_Engine</div>
                <h1 className="glitch-title max-w-4xl text-[clamp(3.6rem,11vw,9.8rem)] font-black leading-[0.82] tracking-[-0.08em]">WHO<br /><span className="text-white/30">ARE</span> YOU<span className="text-[#b7ff3c]">?</span></h1>
                <p className="mt-9 max-w-lg border-l border-[#b7ff3c]/50 pl-5 text-base leading-7 text-white/55 sm:text-lg">Mesin inferensi karakter yang membaca pola jawabanmu. <span className="text-white">Jangan percaya instingmu.</span> Sistem sudah mengamati.</p>
                <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <button className="primary-button group" onClick={startGame} disabled={isBusy}><span>{isBusy ? "MENGHUBUNGKAN..." : "MULAI PERMAINAN"}</span><Zap size={17} className="transition-transform group-hover:translate-x-1" /></button>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/30">[ Tekan untuk membuka sesi ]</span>
                </div>
              </div>
              <div className="relative mx-auto w-full max-w-[480px] lg:mr-0">
                <div className="absolute -inset-8 rounded-full bg-[#b7ff3c]/[0.04] blur-3xl" />
                <div className="terminal-card relative aspect-square overflow-hidden p-6 sm:p-10">
                  <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(circle at 50% 42%, rgba(183,255,60,.11), transparent 32%), linear-gradient(135deg, transparent 48%, rgba(255,0,193,.08) 49%, transparent 50%)" }} />
                  <div className="relative flex h-full flex-col justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                    <div className="flex justify-between"><span>ERR_0x4F2</span><span>v.3.0.1</span></div>
                    <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-full border border-[#b7ff3c]/20 sm:h-56 sm:w-56"><div className="flex h-32 w-32 items-center justify-center rounded-full border border-dashed border-[#b7ff3c]/30 sm:h-40 sm:w-40"><Sparkles className="text-[#b7ff3c]" size={34} strokeWidth={1} /></div></div>
                    <div className="space-y-2"><p className="text-[#b7ff3c]">&gt; identity_scan initialized</p><p>&gt; awaiting human input<span className="cursor-block" /></p></div>
                  </div>
                  <span className="corner corner-tl" /><span className="corner corner-tr" /><span className="corner corner-bl" /><span className="corner corner-br" />
                </div>
                <div className="mt-5 flex justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-white/25"><span>NO_DATA_IS_PRIVATE</span><span>◼ 100% ENCRYPTED</span></div>
              </div>
            </motion.section>
          )}

          {gameState === "playing" && game && (
            <motion.section key="game" initial={motionInitial ?? { opacity: 0 }} animate={{ opacity: 1 }} exit={prefersReducedMotion ? undefined : { opacity: 0 }} transition={motionTransition} className="mx-auto max-w-4xl py-8 sm:py-16">
              <div className="mb-9 flex items-end justify-between border-b border-white/10 pb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40"><span>SESSION // {game.sessionId.slice(0, 8)}</span><span>QUERY_{String(game.step + 1).padStart(2, "0")}</span></div>
              <div className="mb-8 flex items-center gap-4"><div className="h-1.5 flex-1 overflow-hidden bg-white/10"><motion.div className="h-full bg-[#b7ff3c]" animate={{ width: `${Math.min(100, Math.max(3, game.progress))}%` }} transition={prefersReducedMotion ? { duration: 0 } : { duration: .45, ease: [0.23, 1, 0.32, 1] }} /></div><span className="font-mono text-xs text-[#b7ff3c]">{game.progress}%</span></div>
              <AnimatePresence mode="wait"><motion.div key={`${game.step}-${game.question}`} initial={motionInitial ?? { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={prefersReducedMotion ? undefined : { opacity: 0, x: -20 }} transition={prefersReducedMotion ? { duration: 0 } : { duration: .25 }}>
                <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#b7ff3c]"><Terminal size={14} /> Pertanyaan {game.step + 1}</div>
                <h2 className="max-w-3xl text-3xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">{game.question}</h2>
                <p className="mt-5 font-mono text-xs uppercase tracking-[0.16em] text-white/30">Pilih respons yang paling mendekati sinyal pikiranmu.</p>
                <div className="mt-10 grid gap-3 sm:grid-cols-2"><div className="hidden sm:block" />{answers.map((item, index) => <button key={item.value} disabled={isBusy} onClick={() => submitAnswer(item.value)} className={`answer-button ${index === 4 ? "sm:col-span-2 sm:mx-auto sm:w-[calc(50%-0.375rem)]" : ""}`}><span className="font-mono text-[10px] text-[#b7ff3c]">{item.glyph}</span><span>{item.label}</span><ArrowLeft size={14} className="ml-auto rotate-180 opacity-0 transition-opacity group-hover:opacity-100" /></button>)}</div>
              </motion.div></AnimatePresence>
              <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row"><button className="quiet-button" onClick={goBack} disabled={isBusy || game.step === 0}><ChevronLeft size={15} /> KEMBALI</button><button className="quiet-button text-[#ff4fc4] hover:border-[#ff4fc4]/50" onClick={stopGame} disabled={isBusy}><Square size={12} /> BERHENTI</button></div>
            </motion.section>
          )}

          {gameState === "result" && game?.result && (
            <motion.section key="result" initial={motionInitial ?? { opacity: 0, scale: .98 }} animate={{ opacity: 1, scale: 1 }} exit={prefersReducedMotion ? undefined : { opacity: 0 }} transition={motionTransition} className="mx-auto max-w-5xl py-8 sm:py-16">
              <div className="mb-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#b7ff3c]"><span className="flex items-center gap-2"><CircleAlert size={14} /> Inference complete</span><span>CONFIDENCE // HIGH</span></div>
              <div className="result-card grid overflow-hidden lg:grid-cols-[.8fr_1.2fr]">
                <div className="relative min-h-[300px] bg-[#111418] p-5 sm:min-h-[440px] sm:p-8"><div className="absolute inset-0 scanlines opacity-30" />{game.result.photo ? <img src={game.result.photo} alt={game.result.name} className="relative h-full min-h-[280px] w-full object-cover grayscale-[.2] contrast-125" /> : <div className="relative flex h-full min-h-[280px] items-center justify-center text-[#b7ff3c]"><Cpu size={90} strokeWidth={.5} /></div>}<span className="absolute left-8 top-8 font-mono text-[10px] text-white/40">SUBJECT_0{game.step + 1}</span></div>
                <div className="flex flex-col justify-between p-7 sm:p-12"><div><p className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-[#b7ff3c]">// hasil identifikasi</p><h2 className="text-4xl font-black tracking-[-0.06em] sm:text-6xl">{game.result.name}</h2><div className="my-8 h-px w-full bg-white/10" /><p className="text-lg leading-8 text-white/65">{game.result.description}</p></div><div className="mt-12 flex flex-col gap-3 sm:flex-row"><button className="primary-button" onClick={startGame} disabled={isBusy}><RotateCcw size={16} /> MAIN LAGI</button><button className="quiet-button" onClick={() => { setGame(null); setGameState("idle"); }}><ArrowLeft size={15} /> BERANDA</button></div></div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
      <footer className="relative z-10 mx-auto flex max-w-[1400px] justify-between border-t border-white/10 px-5 py-5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/25 sm:px-8 lg:px-12"><span>mrzkyzdnii-akinator // system failure edition</span><span className="hidden sm:block">© 2026 // DO NOT PANIC</span></footer>
    </main>
  );
}
