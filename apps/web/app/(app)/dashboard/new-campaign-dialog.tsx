"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Sparkles } from "lucide-react";

const ACCOUNTS = ["Northwind Data", "Halo Robotics", "Vector Health", "Ionic Freight", "Lumen Analytics"];

/** A real (if small) interaction rather than a decorative button — closing
 *  this hands off to Strategy Builder, where the Strategy Agent actually
 *  composes the playbook for the goal just entered. */
export function NewCampaignDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState(ACCOUNTS[0]);
  const [goal, setGoal] = useState("");

  function create() {
    setOpen(false);
    setGoal("");
    router.push("/strategy-builder");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90">
          <Plus className="h-3.5 w-3.5" /> New Campaign
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New autonomous campaign</DialogTitle>
          <DialogDescription>
            The agent company takes it from here — Strategy Agent composes the
            playbook for this goal, gated by human approval before anything sends.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label className="text-xs text-muted-foreground">Target account</Label>
            <Select value={account} onValueChange={setAccount}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACCOUNTS.map((a) => (
                  <SelectItem key={a} value={a}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Campaign goal</Label>
            <Input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Book an executive proof-of-value meeting"
              className="mt-1.5"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={create} className="gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90">
            <Sparkles className="h-3.5 w-3.5" /> Create campaign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
