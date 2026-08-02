import { Topbar } from "@/components/app-shell/topbar";
import { CommandCenter } from "./command-center";

export default function CommandCenterPage() {
  return (
    <>
      <Topbar
        title="Command Center"
        description="Every signal the agent company is watching, in one operating view"
      />
      <div className="flex-1 p-6 lg:p-8">
        <CommandCenter />
      </div>
    </>
  );
}
