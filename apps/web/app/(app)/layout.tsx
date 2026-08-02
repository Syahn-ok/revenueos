import { Sidebar } from "@/components/app-shell/sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen">
      <Sidebar />
      <main className="flex min-h-screen w-full flex-col lg:pl-[264px]">
        {children}
      </main>
    </div>
  );
}
