import { Topbar } from "@/components/app-shell/topbar";
import { AgentWorkspace } from "./workspace";

export default function AgentsPage() {
  return (
    <>
      <Topbar
        title="Agent Workspace"
        description="Every autonomous workflow, live — with a human approval gate on anything irreversible"
      />
      <AgentWorkspace />
    </>
  );
}
