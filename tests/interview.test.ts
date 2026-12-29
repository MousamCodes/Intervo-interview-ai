import { describe, expect, it } from "vitest";

import {
  clampQuestionCount,
  parseQuestions,
  toTechstackArray,
} from "@/lib/interview";

describe("parseQuestions", () => {
  it("reads a plain JSON array and trims each question", () => {
    expect(parseQuestions('[" What is React? ", "What is a hook?"]')).toEqual([
      "What is React?",
      "What is a hook?",
    ]);
  });

  it("ignores code fences and text around the array", () => {
    const reply = 'Sure!\n```json\n["Q1", "Q2"]\n```\nGood luck.';
    expect(parseQuestions(reply)).toEqual(["Q1", "Q2"]);
  });

  it("rejects a reply with no array", () => {
    expect(() => parseQuestions("I cannot help with that.")).toThrow(
      "did not contain a JSON array"
    );
  });

  it("rejects non-string and blank entries", () => {
    expect(() => parseQuestions("[1, 2]")).toThrow("not an array of strings");
    expect(() => parseQuestions('["Q1", "  "]')).toThrow();
  });
});

describe("toTechstackArray", () => {
  it("splits a comma separated string and drops empty parts", () => {
    expect(toTechstackArray("React, Node,, ")).toEqual(["React", "Node"]);
  });

  it("keeps arrays and returns [] for anything else", () => {
    expect(toTechstackArray(["React"])).toEqual(["React"]);
    expect(toTechstackArray(undefined)).toEqual([]);
  });
});

describe("clampQuestionCount", () => {
  it.each([
    [undefined, 5],
    ["abc", 5],
    [0, 5],
    [-3, 1],
    ["7", 7],
    [100, 15],
  ])("turns %s into %i", (input, expected) => {
    expect(clampQuestionCount(input)).toBe(expected);
  });
});
