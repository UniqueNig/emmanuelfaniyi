import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/login/login-form";
import { getCurrentRole, getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function StudioSignIn({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const session = await getSession();
  // Someone signed in to another account would only bounce off the Studio.
  if (session && (await getCurrentRole()) === "OWNER") redirect("/studio");
  const { from } = await searchParams;
  const next = from && /^\/studio(\/[\w-]+)*$/.test(from) ? from : "/studio";

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-band text-band-fg lg:flex lg:flex-col lg:justify-end lg:p-14">
        <div aria-hidden className="absolute inset-0 bg-band-grid" />
        <p className="relative font-display text-6xl font-extrabold leading-[0.98] tracking-tight xl:text-7xl">
          Plan it. <br /> Post it. <br />
          <span className="text-brand-400">Get paid.</span>
        </p>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <h1 className="text-4xl font-extrabold">Open the Studio</h1>
          <p className="mb-8 mt-3 text-sm leading-relaxed text-muted">Social posts, proposals and invoices, in one private place.</p>
          <LoginForm next={next} />
          <div className="mt-6 flex justify-between text-sm text-muted">
            <Link href="/" className="hover:text-foreground">
              Back to the website
            </Link>
            <Link href="/forgot-password" className="hover:text-foreground">
              Forgot password?
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
