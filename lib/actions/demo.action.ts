"use server";

import { auth, db } from "@/firebase/admin";
import { setSessionCookie } from "@/lib/actions/auth.action";

// One shared demo account so recruiters can try Intervo without signing up.
// It has no password: the server issues a custom token for this uid only.
const DEMO_UID = "intervo-demo-user";
const DEMO_EMAIL = "demo@intervo-interview-ai.vercel.app";
const DEMO_NAME = "Demo User";

const isNotFound = (error: unknown) =>
  (error as { code?: string })?.code === "auth/user-not-found";

async function ensureDemoUser() {
  try {
    await auth.getUser(DEMO_UID);
  } catch (error) {
    if (!isNotFound(error)) throw error;
    await auth.createUser({ uid: DEMO_UID, email: DEMO_EMAIL, displayName: DEMO_NAME });
  }

  const profileRef = db.collection("users").doc(DEMO_UID);
  if (!(await profileRef.get()).exists) {
    await profileRef.set({ name: DEMO_NAME, email: DEMO_EMAIL, createdAt: new Date().toISOString() });
  }
}

/** Step 1: returns a custom token the browser exchanges for an ID token. */
export async function getDemoToken() {
  try {
    await ensureDemoUser();
    return { success: true as const, token: await auth.createCustomToken(DEMO_UID) };
  } catch (error) {
    console.error("Demo token error:", (error as { code?: string })?.code ?? error);
    return { success: false as const, message: "The demo account is unavailable right now. Please try again." };
  }
}

/** Step 2: turns the demo user's ID token into the normal session cookie. */
export async function startDemoSession(idToken: string) {
  try {
    const decoded = await auth.verifyIdToken(idToken);
    if (decoded.uid !== DEMO_UID) {
      return { success: false, message: "That is not the demo account." };
    }
    await setSessionCookie(idToken);
    return { success: true, message: "Signed in to the demo account." };
  } catch (error) {
    console.error("Demo session error:", (error as { code?: string })?.code ?? error);
    return { success: false, message: "Could not start the demo. Please try again." };
  }
}
