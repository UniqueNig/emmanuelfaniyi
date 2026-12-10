import { ToastProvider } from "@/components/admin/ui/toast";
import { StudioShell } from "@/components/workspace/shell";
import { getProfile } from "@/lib/data/profile";
import { portfolioUrl } from "@/lib/seo";
import { studioOwner } from "@/lib/workspace/owner";

/** Writing a week of posts can take a minute or more. */
export const maxDuration = 120;

export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  const session = await studioOwner();
  const profile = await getProfile(session.sub);
  return (
    <ToastProvider>
      <StudioShell name={profile?.name ?? session.username} siteUrl={portfolioUrl(session.username, profile)}>
        {children}
      </StudioShell>
    </ToastProvider>
  );
}
