import { beforeEach, describe, expect, it, vi } from "vitest";

// Replace Gemini and Firestore with fakes: tests need no keys and no network.
const { generateText, add } = vi.hoisted(() => ({
  generateText: vi.fn(),
  add: vi.fn(),
}));
vi.mock("ai", () => ({ generateText }));
vi.mock("@ai-sdk/google", () => ({ google: () => "fake-model" }));
vi.mock("@/firebase/admin", () => ({
  db: { collection: () => ({ add }) },
}));

import { POST } from "@/app/api/vapi/generate/route";

const post = (body: string) =>
  POST(new Request("http://localhost/api/vapi/generate", { method: "POST", body }));

const valid = JSON.stringify({
  role: "Developer",
  level: "Junior",
  type: "Technical",
  techstack: "React, Node",
  amount: 2,
  userid: "user-1",
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/vapi/generate", () => {
  it("returns 400 for a body that is not JSON", async () => {
    expect((await post("not json")).status).toBe(400);
  });

  it("returns 400 when required fields are missing", async () => {
    expect((await post("{}")).status).toBe(400);
    expect(generateText).not.toHaveBeenCalled();
  });

  it("saves the generated questions for the user", async () => {
    generateText.mockResolvedValue({ text: '["Q1", "Q2"]' });
    add.mockResolvedValue({ id: "interview-1" });

    const response = await post(valid);

    expect(await response.json()).toEqual({
      success: true,
      interviewId: "interview-1",
    });
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        questions: ["Q1", "Q2"],
        techstack: ["React", "Node"],
      })
    );
  });

  it("returns 500 and saves nothing when the model reply is unusable", async () => {
    generateText.mockResolvedValue({ text: "no questions here" });

    expect((await post(valid)).status).toBe(500);
    expect(add).not.toHaveBeenCalled();
  });
});
