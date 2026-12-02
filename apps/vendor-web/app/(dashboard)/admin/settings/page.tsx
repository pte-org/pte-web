import { RequireAuth } from "@/features/auth/components";
import { PLATFORM_ADMIN_ONLY } from "@/features/auth/constants";
import { ApplicationQuestionsSection, PlatformSettingsView } from "@/features/commercialization/components";

export default function AdminSettingsPage() {
  return (
    <RequireAuth allowedRoles={PLATFORM_ADMIN_ONLY}>
      <div className="flex flex-col gap-5">
        <PlatformSettingsView />
        <ApplicationQuestionsSection />
      </div>
    </RequireAuth>
  );
}
