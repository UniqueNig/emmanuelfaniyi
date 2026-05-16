import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <p className="font-mono text-sm font-semibold tracking-tight">
            emmanuel<span className="text-brand-500">.</span>admin
          </p>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">
            Sign in
          </h1>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            Restricted area — credentials required.
          </p>
        </div>
        <LoginForm next={from} />
      </div>
    </div>
  );
}
