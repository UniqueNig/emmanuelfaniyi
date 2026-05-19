import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = {
  title: "Create your portfolio",
  description:
    "Sign up free. Build your portfolio in minutes — no code, no redeploys.",
  robots: { index: true, follow: true },
};

export default async function SignupPage() {
  const session = await getSession();
  if (session) redirect("/admin");

  return (
    <div className="flex min-h-screen flex-col">
      <header className="px-6 py-4">
        <Link
          href="/"
          className="font-mono text-sm font-semibold tracking-tight"
        >
          portfolio<span className="text-brand-500">.</span>builder
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Create your portfolio
            </h1>
            <p className="mt-1 text-sm text-[color:var(--muted)]">
              Takes a minute. Free while in early access.
            </p>
          </div>

          <SignupForm />

          <p className="mt-6 text-center text-sm text-[color:var(--muted)]">
            Already have an account?{" "}
            <Link href="/login" className="text-brand-500 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
