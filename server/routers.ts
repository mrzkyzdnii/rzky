import { z } from "zod";
import { Akinator } from "@aqul/akinator-api";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

type GameSession = {
  question: string;
  step: number;
  progress: number;
  isWin: boolean;
  sugestion_name?: string;
  sugestion_desc?: string;
  sugestion_photo?: string | null;
  start(): Promise<void>;
  answer(value: number): Promise<void>;
  cancelAnswer(): Promise<void>;
};

const describeUpstreamError = (error: unknown) => {
  if (error instanceof Error && error.message) return error.message;
  return String(error || "Kesalahan upstream Akinator tidak diketahui.");
};

const createFallbackSession = async (step = 0, progress = 10) => {
  const fallback = new LocalSession();
  await fallback.start();
  fallback.step = Math.min(Math.max(step, 0), fallbackQuestions.length - 1);
  fallback.progress = Math.min(Math.max(progress, 10), 100);
  fallback.question = fallbackQuestions[fallback.step] || fallbackQuestions[0];
  return fallback;
};

const fallbackQuestions = [
  "Apakah kamu lebih nyaman memimpin daripada mengikuti?",
  "Apakah kamu sering menggunakan logika sebelum perasaan?",
  "Apakah kamu mudah beradaptasi dengan situasi baru?",
  "Apakah kamu suka membantu orang lain tanpa diminta?",
  "Apakah kamu menikmati tantangan yang sulit?",
];

class LocalSession implements GameSession {
  question = fallbackQuestions[0];
  step = 0;
  progress = 10;
  isWin = false;
  sugestion_name = "The Adaptive Mind";
  sugestion_desc = "Kamu adalah sosok adaptif yang membaca situasi dengan cepat dan tetap tenang saat menghadapi perubahan.";
  sugestion_photo = null;
  private history: number[] = [];

  async start() {
    this.question = fallbackQuestions[0];
  }

  async answer(value: number) {
    this.history.push(value);
    this.step += 1;
    this.progress = Math.min(100, 10 + this.step * 18);

    if (this.step >= fallbackQuestions.length) {
      const score = this.history.reduce((total, answer) => total + answer, 0);
      this.isWin = true;
      if (score <= 6) {
        this.sugestion_name = "The Strategist";
        this.sugestion_desc = "Kamu cenderung analitis, terarah, dan selalu mencari pola sebelum mengambil keputusan.";
      } else if (score >= 14) {
        this.sugestion_name = "The Visionary";
        this.sugestion_desc = "Kamu penuh rasa ingin tahu, berani mencoba hal baru, dan melihat kemungkinan yang sering dilewatkan orang lain.";
      }
      return;
    }

    this.question = fallbackQuestions[this.step];
  }

  async cancelAnswer() {
    if (this.history.length === 0 || this.isWin) return;
    this.history.pop();
    this.step = Math.max(0, this.step - 1);
    this.progress = Math.max(10, 10 + this.step * 18);
    this.question = fallbackQuestions[this.step];
  }
}

const sessions = new Map<string, GameSession>();

const sessionInput = z.object({ sessionId: z.string().min(8).max(128) });
const answerInput = sessionInput.extend({ answer: z.number().int().min(0).max(4) });

const toQuestion = (sessionId: string, game: GameSession) => ({
  sessionId,
  question: game.question,
  step: game.step,
  progress: Math.round(Number(game.progress) || 0),
  isWin: Boolean(game.isWin),
  result: game.isWin
    ? {
        name: game.sugestion_name || "Karakter tidak dikenal",
        description: game.sugestion_desc || "Sistem berhasil menemukan kecocokan.",
        photo: game.sugestion_photo || null,
      }
    : null,
});

const getSession = (sessionId: string) => {
  const game = sessions.get(sessionId);
  if (!game) throw new Error("Sesi permainan tidak ditemukan atau sudah dihentikan.");
  return game;
};

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  akinator: router({
    start: publicProcedure.mutation(async () => {
      const sessionId = crypto.randomUUID();
      let game: GameSession;
      try {
        const onlineGame = new Akinator({
          region: "id",
          childMode: true,
          config: { headersTimeout: 10_000, bodyTimeout: 10_000 },
        });
        await onlineGame.start();
        game = onlineGame;
      } catch (error) {
        console.warn("Akinator upstream tidak tersedia, memakai mode lokal:", describeUpstreamError(error));
        game = await createFallbackSession();
      }
      sessions.set(sessionId, game);
      return toQuestion(sessionId, game);
    }),

    answer: publicProcedure.input(answerInput).mutation(async ({ input }) => {
      let game = getSession(input.sessionId);
      try {
        await game.answer(input.answer);
      } catch (error) {
        if (game instanceof LocalSession) throw error;
        console.warn("Akinator answer gagal, berpindah ke mode lokal:", describeUpstreamError(error));
        game = await createFallbackSession(game.step, game.progress);
        await game.answer(input.answer);
        sessions.set(input.sessionId, game);
      }
      return toQuestion(input.sessionId, game);
    }),

    back: publicProcedure.input(sessionInput).mutation(async ({ input }) => {
      let game = getSession(input.sessionId);
      if (game.step > 0) {
        try {
          await game.cancelAnswer();
        } catch (error) {
          if (game instanceof LocalSession) throw error;
          console.warn("Akinator back gagal, berpindah ke mode lokal:", describeUpstreamError(error));
          game = await createFallbackSession(Math.max(game.step - 1, 0), Math.max(game.progress - 18, 10));
          sessions.set(input.sessionId, game);
        }
      }
      return toQuestion(input.sessionId, game);
    }),

    stop: publicProcedure.input(sessionInput).mutation(({ input }) => {
      sessions.delete(input.sessionId);
      return { success: true } as const;
    }),
  }),
});

export type AppRouter = typeof appRouter;
