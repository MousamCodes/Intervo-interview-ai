import { google } from "@ai-sdk/google";
import { generateText } from "ai";

import { db } from "@/firebase/admin";
import {
  clampQuestionCount,
  parseQuestions,
  toTechstackArray,
} from "@/lib/interview";
import { getRandomInterviewCover } from "@/lib/utils";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, message: "Request body must be JSON." },
      { status: 400 }
    );
  }

  const { type, role, level, techstack, amount, userid } = body;

  if (!role || !level || !type || !userid) {
    return Response.json(
      {
        success: false,
        message: "Missing required fields: role, level, type and userid.",
      },
      { status: 400 }
    );
  }

  const questionCount = clampQuestionCount(amount);
  const techstackArray = toTechstackArray(techstack);

  try {
    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: `Prepare questions for a job interview.
        The job role is ${role}.
        The job experience level is ${level}.
        The tech stack used in the job is: ${techstackArray.join(", ") || "not specified"}.
        The focus between behavioural and technical questions should lean towards: ${type}.
        The amount of questions required is: ${questionCount}.
        Please return only the questions, without any additional text.
        The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
        Return the questions formatted like this:
        ["Question 1", "Question 2", "Question 3"]`,
    });

    const interview = {
      role: String(role),
      type: String(type),
      level: String(level),
      techstack: techstackArray,
      questions: parseQuestions(text),
      userId: String(userid),
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection("interviews").add(interview);

    return Response.json(
      { success: true, interviewId: docRef.id },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Interview generation failed:", error);
    const message =
      error instanceof Error ? error.message : "Unknown error occurred.";

    return Response.json({ success: false, message }, { status: 500 });
  }
}

export async function GET() {
  return Response.json(
    { success: true, message: "Interview generation endpoint is running." },
    { status: 200 }
  );
}
