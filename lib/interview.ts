/** Pure helpers for interview generation, kept separate so they can be unit tested. */

/**
 * Extracts a JSON array of strings from an LLM reply, tolerating markdown
 * code fences and extra prose around the array.
 */
export const parseQuestions = (text: string): string[] => {
  const cleaned = text.replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1) {
    throw new Error("Model response did not contain a JSON array.");
  }

  const parsed: unknown = JSON.parse(cleaned.slice(start, end + 1));
  if (
    !Array.isArray(parsed) ||
    !parsed.every((q): q is string => typeof q === "string" && q.trim() !== "")
  ) {
    throw new Error("Model response was not an array of strings.");
  }

  return parsed.map((q) => q.trim());
};

/** Accepts "React, Node" or ["React", "Node"] and always returns an array. */
export const toTechstackArray = (techstack: unknown): string[] => {
  if (Array.isArray(techstack)) return techstack.map(String);
  if (typeof techstack === "string") {
    return techstack
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
};

/** Defaults to 5 questions and keeps the count between 1 and 15. */
export const clampQuestionCount = (amount: unknown): number =>
  Math.min(Math.max(Number(amount) || 5, 1), 15);
