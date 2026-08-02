import { Topbar } from "@/components/app-shell/topbar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FlaskConical, Sparkles } from "lucide-react";
import { SimulationLab } from "./lab";
import { ScenarioEngine } from "./scenario-engine";

export default function SimulationLabPage() {
  return (
    <>
      <Topbar
        title="Simulation Lab · Northwind Data"
        description="Forecast this account's campaign before launch, or ask what-if and watch the strategy recalculate"
      />

      <div className="flex-1 p-6 lg:p-8">
        <Tabs defaultValue="scenario">
          <TabsList className="glass h-auto w-full justify-start gap-1 bg-transparent p-1 sm:w-fit">
            <TabsTrigger value="scenario" className="gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Scenario Engine
            </TabsTrigger>
            <TabsTrigger value="campaign" className="gap-1.5">
              <FlaskConical className="h-3.5 w-3.5" /> Campaign Forecast
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scenario" className="mt-6">
            <ScenarioEngine />
          </TabsContent>
          <TabsContent value="campaign" className="mt-6">
            <SimulationLab />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
