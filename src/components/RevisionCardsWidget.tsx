import React from "react";
import { ListCollapse, ChevronRight, Zap } from "lucide-react";
import { RevisionCard } from "../types";

interface RevisionCardsWidgetProps {
  revisionCards: RevisionCard[];
}

export default function RevisionCardsWidget({ revisionCards }: RevisionCardsWidgetProps) {
  if (!revisionCards || revisionCards.length === 0) {
    return (
      <div id="no-revision-cards-alert" className="flex flex-col items-center justify-center p-12 text-center bg-zinc-900/40 rounded-2xl border border-zinc-800">
        <ListCollapse className="w-12 h-12 text-violet-500/80 mb-3 animate-pulse" />
        <p className="text-zinc-400 font-medium">No revision guides generated.</p>
        <p className="text-xs text-zinc-500 mt-1">Submit notes to generate structured, lightning-fast summaries.</p>
      </div>
    );
  }

  return (
    <div id="revision-guide-workspace" className="w-full space-y-6">
      {/* Tab Header Decor */}
      <div className="pb-2 border-b border-zinc-800/60">
        <span className="text-[10px] font-mono tracking-widest text-violet-400 uppercase">SPEED RECALL PILLARS</span>
        <h3 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400 animate-bounce" />
          <span>Core Revision Units ({revisionCards.length})</span>
        </h3>
      </div>

      {/* Grid of Synthesized Chapters/Pillars */}
      <div id="revision-cards-list" className="space-y-5">
        {revisionCards.map((card, idx) => (
          <div
            key={card.id || `rc-${idx}`}
            id={`revision-panel-${idx}`}
            className="p-6 md:p-7 rounded-xl bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 hover:border-violet-500/20 shadow-md transition-all duration-300"
          >
            {/* Title / Pillar Label */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pb-4 mb-4 border-b border-zinc-850">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-md bg-violet-950/80 border border-violet-500/30 text-[10px] font-mono text-violet-400 font-bold">
                  0{idx + 1}
                </span>
                <h4 className="text-base font-bold text-zinc-100 tracking-tight leading-none">
                  {card.title}
                </h4>
              </div>
              <span className="text-[10px] font-mono text-zinc-500 bg-zinc-800/40 px-2 py-0.5 rounded border border-zinc-800/80 self-start sm:self-auto uppercase">
                Active Pillar Summary
              </span>
            </div>

            {/* List of bullet points with exquisite custom spacing and marker styles */}
            <ul className="space-y-3.5 pl-1">
              {card.bullets.map((bullet, bIdx) => (
                <li
                  key={`b-${bIdx}`}
                  className="group flex items-start gap-3.5 text-xs text-zinc-300 leading-relaxed font-normal"
                >
                  <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-violet-500 group-hover:scale-125 group-hover:bg-violet-400 shadow-[0_0_8px_rgba(139,92,246,0.8)] transition-all duration-200" />
                  <span className="group-hover:text-zinc-100 transition-colors duration-150">
                    {bullet}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
