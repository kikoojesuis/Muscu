import { Section } from "@/components/section";
import { requestToday } from "@/lib/today";

import { getMyProfile } from "../server/queries";
import { ProfileForm } from "./profile-form";

export async function ProfilePanel() {
  const profile = await getMyProfile();
  return (
    <Section
      title="Mes informations"
      description="Elles servent à estimer ta dépense calorique et à suivre ton objectif."
    >
      <ProfileForm profile={profile} today={await requestToday()} />
    </Section>
  );
}
