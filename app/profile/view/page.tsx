import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileView } from "@/components/market/profile-view";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <main>
      <section className="px-5 py-8 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
          <Suspense fallback={<p className="text-[13px] text-faint">Loading profile…</p>}>
            <ProfileView />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
