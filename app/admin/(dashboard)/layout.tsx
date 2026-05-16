import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { UrqlProvider } from "@/components/providers/urql-provider";
import { ToastProvider } from "@/components/admin/ui/toast";
import { Sidebar } from "@/components/admin/sidebar";
import { MobileNav } from "@/components/admin/mobile-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  return (
    <UrqlProvider>
      <ToastProvider>
        <div className="flex min-h-screen">
          <Sidebar email={session.email} />
          <div className="flex flex-1 flex-col">
            <MobileNav email={session.email} />
            <div className="flex-1 overflow-x-hidden">{children}</div>
          </div>
        </div>
      </ToastProvider>
    </UrqlProvider>
  );
}
