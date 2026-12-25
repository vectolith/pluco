import { AppBottomNav } from "@/components/app-bottom-nav";

export const metadata = { title: "Home" };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap pb-28 pt-10">
      {children}
      <AppBottomNav />
    </div>
  );
}
