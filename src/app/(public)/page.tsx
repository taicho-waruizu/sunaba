import { Suspense } from "react";
import { AuthMessage } from "@/features/auth/components/auth-message";
import { SignInButton } from "@/features/auth/components/sign-in-button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6">
      <h1 className="text-4xl font-bold">すなば</h1>
      <Suspense>
        <AuthMessage />
      </Suspense>
      <SignInButton />
    </main>
  );
}
