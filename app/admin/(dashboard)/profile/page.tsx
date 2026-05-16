import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { ProfileEditor } from "./profile-editor";

export default async function ProfileAdminPage() {
  const profile = await prisma.profile.findFirst();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <PageHeader
        title="Profile"
        description="Your bio, photo, and social links — shown across the public site."
      />
      <ProfileEditor initial={profile} />
    </div>
  );
}
