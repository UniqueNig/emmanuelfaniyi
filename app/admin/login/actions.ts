"use server";

import { redirect } from "next/navigation";
import { loginWithCredentials, destroySession } from "@/lib/auth";

export type LoginState =
  | { status: "idle" }
  | { status: "error"; message: string };

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");

  if (!email || !password) {
    return { status: "error", message: "Email and password are required." };
  }

  try {
    await loginWithCredentials(email, password);
  } catch (err) {
    const msg =
      err instanceof Error && err.message === "INVALID_CREDENTIALS"
        ? "Invalid email or password."
        : "Login failed. Please try again.";
    return { status: "error", message: msg };
  }

  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}
