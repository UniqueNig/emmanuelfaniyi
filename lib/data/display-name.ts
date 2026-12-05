import { getUserByUsername } from "./user";
import { getProfile } from "./profile";

/**
 * The portfolio owner's public name for metadata ("Jane Doe"), falling back to
 * "@username" when they haven't filled in their profile. Both lookups are
 * cached, so calling this from generateMetadata adds no extra DB work.
 */
export async function getDisplayName(username: string): Promise<string> {
  const user = await getUserByUsername(username);
  const profile = user ? await getProfile(user.id) : null;
  return profile?.name?.trim() || `@${username}`;
}
