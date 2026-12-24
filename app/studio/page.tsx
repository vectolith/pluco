import type { Metadata } from "next";
import { CreatorStudio } from "@/components/creator-studio";

export const metadata: Metadata = {
  title: "Creator Studio",
  description: "Manage your PLUCO collections, primary sales and marketplace proceeds.",
};

export default function StudioPage() {
  return (
    <main className="wrap min-h-[70vh] py-10 sm:py-14">
      <CreatorStudio />
    </main>
  );
}
