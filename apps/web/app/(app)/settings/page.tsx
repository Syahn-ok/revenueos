import { Topbar } from "@/components/app-shell/topbar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Building,
  Plug,
  ShieldCheck,
  Users,
  CreditCard,
  Check,
} from "lucide-react";

const integrations = [
  { name: "Salesforce", desc: "CRM sync — accounts, contacts, opportunities", connected: true },
  { name: "HubSpot", desc: "Marketing automation & lifecycle stages", connected: false },
  { name: "6sense", desc: "Intent data provider", connected: true },
  { name: "LinkedIn Ads", desc: "Outreach & ad audiences", connected: true },
  { name: "Gmail / Outlook", desc: "Email send & tracking", connected: false },
  { name: "Slack", desc: "Approval notifications", connected: true },
];

const team = [
  { name: "Shakir Ghate", email: "shakir.ghate@routemobile.com", role: "Owner" },
  { name: "Ava Chen", email: "ava@revenueos.io", role: "Admin" },
  { name: "Marcus Bell", email: "marcus@revenueos.io", role: "Member" },
];

export default function SettingsPage() {
  return (
    <>
      <Topbar title="Settings" description="Organization, integrations and autonomous guardrails" />

      <div className="flex-1 p-6 lg:p-8">
        <Tabs defaultValue="general">
          <TabsList className="glass h-auto w-full justify-start gap-1 bg-transparent p-1 sm:w-fit">
            <TabsTrigger value="general" className="gap-1.5"><Building className="h-3.5 w-3.5" /> General</TabsTrigger>
            <TabsTrigger value="integrations" className="gap-1.5"><Plug className="h-3.5 w-3.5" /> Integrations</TabsTrigger>
            <TabsTrigger value="guardrails" className="gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Guardrails</TabsTrigger>
            <TabsTrigger value="team" className="gap-1.5"><Users className="h-3.5 w-3.5" /> Team</TabsTrigger>
            <TabsTrigger value="billing" className="gap-1.5"><CreditCard className="h-3.5 w-3.5" /> Billing</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="mt-6 max-w-2xl space-y-5">
            <div className="glass rounded-2xl p-6">
              <h2 className="font-semibold tracking-tight">Organization</h2>
              <div className="mt-4 space-y-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Organization name</Label>
                  <Input className="mt-1.5" defaultValue="Route Mobile" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Primary domain</Label>
                  <Input className="mt-1.5" defaultValue="routemobile.com" />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5">
                  <div>
                    <p className="text-sm">Enterprise SSO (SAML)</p>
                    <p className="text-xs text-muted-foreground">Required for team members to sign in via Okta</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="integrations" className="mt-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {integrations.map((i) => (
                <div key={i.name} className="glass rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.05] text-xs font-semibold">
                      {i.name.slice(0, 2)}
                    </div>
                    {i.connected ? (
                      <Badge className="gap-1 border-[#66e6a0]/30 bg-[#66e6a0]/15 font-normal text-[#66e6a0]" variant="outline">
                        <Check className="h-3 w-3" /> Connected
                      </Badge>
                    ) : (
                      <Button size="sm" variant="outline">Connect</Button>
                    )}
                  </div>
                  <p className="mt-3 text-sm font-medium">{i.name}</p>
                  <p className="text-xs text-muted-foreground">{i.desc}</p>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="guardrails" className="mt-6 max-w-2xl space-y-3">
            {[
              { label: "Require human approval for first outbound touch", checked: true },
              { label: "Require human approval above $5K ad spend / campaign", checked: true },
              { label: "Auto-redact PII before sending context to LLM providers", checked: true },
              { label: "Block competitor mentions in generated content", checked: true },
              { label: "Allow agents to auto-approve routine follow-ups", checked: false },
            ].map((g) => (
              <div key={g.label} className="glass flex items-center justify-between rounded-xl px-4 py-3.5">
                <p className="text-sm">{g.label}</p>
                <Switch defaultChecked={g.checked} />
              </div>
            ))}
          </TabsContent>

          <TabsContent value="team" className="mt-6">
            <div className="glass divide-y divide-white/[0.06] rounded-2xl p-2">
              {team.map((t) => (
                <div key={t.email} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 border border-white/10">
                      <AvatarFallback className="bg-gradient-to-br from-violet to-cyan text-xs font-semibold text-background">
                        {t.name.split(" ").map((p) => p[0]).join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.email}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="font-normal">{t.role}</Badge>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="billing" className="mt-6 max-w-2xl">
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="kicker">Current plan</p>
                  <h2 className="mt-1 text-lg font-semibold tracking-tight">Enterprise</h2>
                </div>
                <Button variant="outline">Manage billing</Button>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Unlimited agent workflows · SSO/SCIM · Dedicated vector namespace · SOC 2 report available
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
