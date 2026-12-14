"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { signInWithCustomToken } from "firebase/auth";

import { Button } from "@/components/ui/button";
import { auth } from "@/firebase/client";
import { getDemoToken, startDemoSession } from "@/lib/actions/demo.action";

const DemoLoginButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleDemo = async () => {
    setIsLoading(true);
    try {
      const tokenResult = await getDemoToken();
      if (!tokenResult.success) {
        toast.error(tokenResult.message);
        return;
      }

      const credential = await signInWithCustomToken(auth, tokenResult.token);
      const result = await startDemoSession(await credential.user.getIdToken());

      if (result.success) {
        toast.success("You're in the demo account. Take an interview to try it out.");
        router.push("/");
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error("Demo sign-in error:", error);
      toast.error("Could not start the demo. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-2 rounded-2xl border border-primary-200/20 bg-primary-200/5 px-6 py-5 text-center">
      <p className="text-light-100 text-sm">Just looking around? No sign-up needed.</p>
      <Button
        type="button"
        onClick={handleDemo}
        disabled={isLoading}
        variant="outline"
        className="w-full min-h-10 cursor-pointer !rounded-full border-primary-200/50 !bg-transparent font-bold text-primary-200 hover:!bg-primary-200/10 hover:text-primary-100"
      >
        {isLoading ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Opening demo…
          </>
        ) : (
          "Try the demo account"
        )}
      </Button>
    </div>
  );
};

export default DemoLoginButton;
