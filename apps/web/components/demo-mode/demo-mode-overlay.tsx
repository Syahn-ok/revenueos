"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useTimeouts } from "@/hooks/use-timeouts";
import { useDemoMode } from "./demo-mode-context";
import {
  AgentsWakeScene,
  ResearchScene,
  GraphGrowScene,
  BoardroomScene,
  SimulationScene,
  TwinScene,
  StrategyScene,
  OutreachScene,
  PresentationScene,
} from "./demo-mode-scenes";
import { Play, Pause, SkipForward, X, RotateCcw, ArrowRight } from "lucide-react";

const SCENES = [
  { title: "Agents waking up", subtitle: "Eight specialized agents coming online", Component: AgentsWakeScene, duration: 4000 },
  { title: "Research starts", subtitle: "Research Agent builds the account dossier", Component: ResearchScene, duration: 4200 },
  { title: "Knowledge Graph grows", subtitle: "Relationships mapped in real time", Component: GraphGrowScene, duration: 4400 },
  { title: "Boardroom convenes", subtitle: "The agents debate the account, live", Component: BoardroomScene, duration: 5400 },
  { title: "Simulation runs", subtitle: "Forecasting the outcome before a message is sent", Component: SimulationScene, duration: 3600 },
  { title: "Company analyzed", subtitle: "The Digital Twin updates across every dimension", Component: TwinScene, duration: 3600 },
  { title: "Strategy generated", subtitle: "A playbook composed from the evidence", Component: StrategyScene, duration: 3800 },
  { title: "Outreach generated", subtitle: "Execution Agent drafts the first touch", Component: OutreachScene, duration: 4400 },
  { title: "Presentation created", subtitle: "Campaign ready for human approval", Component: PresentationScene, duration: Infinity },
];

export function DemoModeOverlay() {
  const { isOpen, close } = useDemoMode();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const { after, clearAll } = useTimeouts();

  const isLast = sceneIndex === SCENES.length - 1;
  const scene = SCENES[sceneIndex];

  function schedule(index: number) {
    const s = SCENES[index];
    if (!isFinite(s.duration)) return;
    after(s.duration, () => setSceneIndex((i) => Math.min(i + 1, SCENES.length - 1)));
  }

  useEffect(() => {
    if (!isOpen) return;
    setSceneIndex(0);
    setPlaying(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !playing) return;
    schedule(sceneIndex);
    return clearAll;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, playing, sceneIndex]);

  function togglePlay() {
    if (playing) {
      clearAll();
      setPlaying(false);
    } else {
      setPlaying(true);
    }
  }

  function skip() {
    clearAll();
    setSceneIndex((i) => Math.min(i + 1, SCENES.length - 1));
  }

  function replay() {
    clearAll();
    setSceneIndex(0);
    setPlaying(true);
  }

  function handleClose() {
    clearAll();
    close();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-background/85 p-4 backdrop-blur-xl">
      <div className="glass-strong noise relative flex min-h-[30rem] w-full max-w-3xl flex-col overflow-hidden rounded-3xl p-8 sm:p-10">
        <button
          onClick={handleClose}
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {SCENES.map((_, i) => (
            <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className={cn("h-full rounded-full bg-gradient-to-r from-violet to-cyan", i < sceneIndex ? "w-full" : i === sceneIndex ? "w-full" : "w-0")}
                style={
                  i === sceneIndex && isFinite(scene.duration)
                    ? { animation: `scene-fill ${scene.duration}ms linear forwards`, animationPlayState: playing ? "running" : "paused" }
                    : undefined
                }
              />
            </div>
          ))}
        </div>
        <p className="mt-2 text-[10px] uppercase tracking-wider text-muted-foreground">
          Autonomous campaign · scene {sceneIndex + 1} of {SCENES.length}
        </p>

        <div className="mt-8 flex flex-1 flex-col">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={sceneIndex}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-1 flex-col"
            >
              <p className="kicker text-center">{scene.subtitle}</p>
              <h2 className="mt-1 text-center text-2xl font-semibold tracking-tight">{scene.title}</h2>
              <div className="mt-8 flex flex-1 items-center justify-center">
                <scene.Component />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2">
          {isLast ? (
            <>
              <Button variant="outline" onClick={replay} className="gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Replay
              </Button>
              <Link href="/dashboard" onClick={handleClose}>
                <Button className="gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90">
                  Enter the platform <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={togglePlay} className="gap-1.5">
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? "Pause" : "Resume"}
              </Button>
              <Button variant="outline" size="sm" onClick={skip} className="gap-1.5">
                <SkipForward className="h-3.5 w-3.5" /> Skip
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
