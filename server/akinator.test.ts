import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@aqul/akinator-api", () => ({
  Akinator: class MockAkinator {
    step = 0;
    progress = 0;
    question = "Apakah karakter ini nyata?";
    isWin = false;
    sugestion_name = "Neo";
    sugestion_desc = "Karakter simulasi untuk pengujian.";
    sugestion_photo = "https://example.com/neo.jpg";

    async start() {
      this.step = 0;
      this.progress = 10;
      this.question = "Apakah karakter ini nyata?";
    }

    async answer(value: number) {
      if (value < 0 || value > 4) throw new Error("Jawaban tidak valid");
      this.step += 1;
      this.progress = this.step === 1 ? 45 : 100;
      this.question = this.step === 1 ? "Apakah karakter ini memakai teknologi?" : "Selesai.";
      this.isWin = this.step >= 2;
    }

    async cancelAnswer() {
      this.step = Math.max(0, this.step - 1);
      this.progress = this.step === 0 ? 10 : 45;
      this.question = this.step === 0 ? "Apakah karakter ini nyata?" : "Apakah karakter ini memakai teknologi?";
      this.isWin = false;
    }
  },
}));

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => undefined } as TrpcContext["res"],
  };
}

describe("akinator tRPC procedures", () => {
  const caller = appRouter.createCaller(createContext());
  let sessionId = "";

  beforeEach(async () => {
    const state = await caller.akinator.start();
    sessionId = state.sessionId;
  });

  it("starts a session with an Indonesian question state", async () => {
    const started = await caller.akinator.start();
    expect(started.sessionId).toMatch(/^[0-9a-f-]{36}$/);
    expect(started.question).toContain("nyata");
    expect(started.step).toBe(0);
    expect(started.progress).toBe(10);
    expect(started.isWin).toBe(false);

    const state = await caller.akinator.answer({ sessionId, answer: 0 });
    expect(state.step).toBe(1);
    expect(state.progress).toBe(45);
    expect(state.isWin).toBe(false);
    expect(state.question).toContain("teknologi");
  });

  it("answers until a result is mapped correctly", async () => {
    await caller.akinator.answer({ sessionId, answer: 0 });
    const result = await caller.akinator.answer({ sessionId, answer: 3 });
    expect(result.isWin).toBe(true);
    expect(result.result).toEqual({
      name: "Neo",
      description: "Karakter simulasi untuk pengujian.",
      photo: "https://example.com/neo.jpg",
    });
  });

  it("moves back to the previous question", async () => {
    await caller.akinator.answer({ sessionId, answer: 0 });
    const state = await caller.akinator.back({ sessionId });
    expect(state.step).toBe(0);
    expect(state.progress).toBe(10);
    expect(state.question).toContain("nyata");
  });

  it("stops a session idempotently", async () => {
    await expect(caller.akinator.stop({ sessionId })).resolves.toEqual({ success: true });
    await expect(caller.akinator.back({ sessionId })).rejects.toThrow("Sesi permainan tidak ditemukan");
  });

  it("rejects an invalid answer before touching a session", async () => {
    await expect(caller.akinator.answer({ sessionId, answer: 5 })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
