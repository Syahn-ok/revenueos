import { Topbar } from "@/components/app-shell/topbar";
import { Boardroom } from "./boardroom";

export default function BoardroomPage() {
  return (
    <>
      <Topbar
        title="AI Boardroom"
        description="Research any company live, then watch the agent company debate it — presentation, argument, challenge, verification, decision"
      />
      <div className="flex-1 p-6 lg:p-8">
        <Boardroom />
      </div>
    </>
  );
}
