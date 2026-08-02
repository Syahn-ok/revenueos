import { Topbar } from "@/components/app-shell/topbar";
import { StrategyBuilder } from "./builder";

export default function StrategyBuilderPage() {
  return (
    <>
      <Topbar
        title="Strategy Builder"
        description="Compose the autonomous playbooks your agents execute"
      />
      <StrategyBuilder />
    </>
  );
}
