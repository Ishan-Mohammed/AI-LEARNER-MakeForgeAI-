import React, { useState } from "react";
import { Search, Compass, BookOpen, AlertCircle } from "lucide-react";
import { KeyConcept } from "../types";

interface KeyConceptsWidgetProps {
  concepts: KeyConcept[];
}

export default function KeyConceptsWidget({ concepts }: KeyConceptsWidgetProps) {
  const [searchTerm, setSearchTerm] = useState("");

  if (!concepts || concepts.length === 0) {
    return (
      <div id="no-concepts-alert" className="flex flex-col items-center justify-center p-12 text-center bg-zinc-900/40 rounded-2xl border border-zinc-800">
        <Compass className="w-12 h-12 text-violet-500/80 mb-3 animate-pulse" />
        <p className="text-zinc-400 font-medium">No key concepts forged.</p>
        <p className="text-xs text-zinc-500 mt-1">Submit high-density text above to extract core terms.</p>
      </div>
    );
  }

  // Filter based on search term
  const filteredConcepts = concepts.filter(
    (c) =>
      c.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.definition.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="key-concepts-workspace" className="w-full space-y-6">
      {/* Search Bar Accent */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-zinc-800/60">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-violet-400 uppercase">CONCEPT DIRECTORY</span>
          <h3 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-violet-500" />
            <span>Extracted Vocabulary ({concepts.length})</span>
          </h3>
        </div>

        <div id="concept-search-wrapper" className="relative w-full sm:w-64">
          <input
            id="concept-search-input"
            type="text"
            placeholder="Search concepts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-1.5 pl-9 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-500 tracking-wide focus:border-violet-500/60 focus:outline-none transition-all focus:ring-1 focus:ring-violet-500/20"
          />
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-500" />
        </div>
      </div>

      {/* Main List */}
      {filteredConcepts.length === 0 ? (
        <div id="search-not-found" className="flex items-center justify-center gap-2.5 p-8 text-center bg-zinc-900/10 rounded-xl border border-dashed border-zinc-800/80 text-zinc-500 text-xs font-medium">
          <AlertCircle className="w-4 h-4" />
          <span>No concepts match "{searchTerm}"</span>
        </div>
      ) : (
        <div id="concepts-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredConcepts.map((concept, idx) => (
            <div
              key={concept.id || `kc-${idx}`}
              id={`concept-card-${idx}`}
              className="group p-5 rounded-xl bg-gradient-to-br from-zinc-900/90 to-zinc-950 border border-zinc-800/80 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-950/10 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Index & Header Pill */}
                <div className="flex items-center justify-between mb-3.5">
                  <span className="font-mono text-[10px] text-violet-400/80 tracking-widest uppercase">
                    GLOSSARY #{idx + 1}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500 group-hover:scale-125 transition-transform" />
                </div>

                {/* Term */}
                <h4 className="text-base font-bold text-zinc-100 group-hover:text-violet-300 transition-colors duration-200 mb-2 tracking-tight">
                  {concept.term}
                </h4>

                {/* Definition */}
                <p className="text-xs text-zinc-400 font-normal leading-relaxed text-zinc-400">
                  {concept.definition}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
