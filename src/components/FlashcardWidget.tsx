import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Rotate3d, HelpCircle, Flame } from "lucide-react";
import { Flashcard } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface FlashcardWidgetProps {
  cards: Flashcard[];
}

export default function FlashcardWidget({ cards }: FlashcardWidgetProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Reset flip when card changes
  useEffect(() => {
    setIsFlipped(false);
  }, [currentIndex]);

  if (!cards || cards.length === 0) {
    return (
      <div id="no-flashcards-alert" className="flex flex-col items-center justify-center p-12 text-center bg-zinc-900/40 rounded-2xl border border-zinc-800">
        <LayersIcon className="w-12 h-12 text-violet-500/80 mb-3 animate-pulse" />
        <p className="text-zinc-400 font-medium">No flashcards available.</p>
        <p className="text-xs text-zinc-500 mt-1">Submit study material to forge active-recall cards.</p>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  // Keyboard controls for a nice UX
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        handleFlip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, isFlipped, cards.length]);

  return (
    <div id="flashcard-workspace" className="flex flex-col items-center py-4 w-full">
      {/* Index Counter */}
      <div id="flashcard-streak-badge" className="flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full bg-violet-950/40 border border-violet-800/40 text-violet-300 text-xs font-mono">
        <Flame className="w-3.5 h-3.5 text-amber-500" />
        <span>CARD {currentIndex + 1} OF {cards.length}</span>
      </div>

      {/* 3D Perspective Card Container */}
      <div 
        id="flashcard-perspective-box"
        className="w-full max-w-xl h-80 relative cursor-pointer group"
        onClick={handleFlip}
        style={{ perspective: "1000px" }}
      >
        <motion.div
          id="flashcard-inner-3d"
          className="w-full h-full duration-500 transform-style-3d relative"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Card Front */}
          <div
            id={`flashcard-front-${currentIndex}`}
            className="absolute inset-0 w-full h-full p-8 rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-950 border border-violet-500/20 shadow-lg shadow-violet-950/10 backface-hidden flex flex-col justify-between"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="flex justify-between items-start">
              <span className="px-2.5 py-1 text-[10px] font-mono tracking-widest uppercase text-violet-400 bg-violet-950/80 border border-violet-500/30 rounded">
                QUESTION
              </span>
              <Rotate3d className="w-4 h-4 text-zinc-500 group-hover:text-violet-400 transition-colors" />
            </div>

            <div className="my-auto py-4">
              <p className="text-lg md:text-xl text-zinc-100 font-medium leading-relaxed font-sans text-center">
                {currentCard.question}
              </p>
            </div>

            <div className="text-center text-[11px] text-zinc-500 font-mono tracking-wide">
              Click anyway or press <kbd className="px-1.5 py-0.5 bg-zinc-800 rounded border border-zinc-700 text-zinc-400">Space</kbd> to reveal answer
            </div>
          </div>

          {/* Card Back */}
          <div
            id={`flashcard-back-${currentIndex}`}
            className="absolute inset-0 w-full h-full p-8 rounded-2xl bg-gradient-to-br from-violet-950/90 to-zinc-950 border border-violet-500/40 shadow-xl shadow-violet-500/5 backface-hidden flex flex-col justify-between"
            style={{ 
              backfaceVisibility: "hidden", 
              transform: "rotateY(180deg)" 
            }}
          >
            <div className="flex justify-between items-start">
              <span className="px-2.5 py-1 text-[10px] font-mono tracking-widest uppercase text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 rounded">
                ANSWER
              </span>
              <Rotate3d className="w-4 h-4 text-violet-400" />
            </div>

            <div className="my-auto py-4 overflow-y-auto max-h-48 custom-scrollbar">
              <p className="text-base md:text-lg text-zinc-200 font-normal leading-relaxed text-center leading-relaxed">
                {currentCard.answer}
              </p>
            </div>

            <div className="text-center text-[11px] text-zinc-500 font-mono tracking-wide">
              Click again to flip back
            </div>
          </div>
        </motion.div>
      </div>

      {/* Control Chevron Bar */}
      <div id="flashcard-controls" className="flex items-center gap-6 mt-8">
        <button
          id="prev-flashcard-btn"
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          className="flex items-center justify-center w-11 h-11 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-violet-400 hover:border-violet-500/40 hover:bg-zinc-800/80 active:scale-95 transition-all outline-none focus:ring-2 focus:ring-violet-500/40"
          title="Previous Card (← Arrow)"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          id="flip-main-button"
          onClick={handleFlip}
          className="px-6 py-2 rounded-lg bg-zinc-900/60 border border-zinc-800 text-xs font-mono text-zinc-300 uppercase tracking-widest hover:bg-violet-950/30 hover:border-violet-500/30 hover:text-violet-300 transition-all flex items-center gap-2"
        >
          <Rotate3d className="w-3.5 h-3.5" />
          <span>Flip Card</span>
        </button>

        <button
          id="next-flashcard-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          className="flex items-center justify-center w-11 h-11 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-violet-400 hover:border-violet-500/40 hover:bg-zinc-800/80 active:scale-95 transition-all outline-none focus:ring-2 focus:ring-violet-500/40"
          title="Next Card (→ Arrow)"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Learning Prompt Guide */}
      <p className="text-[11px] text-zinc-500 mt-6 font-sans text-center flex items-center gap-1.5 justify-center">
        <HelpCircle className="w-3 h-3 text-violet-500" />
        Tip: You can use the left and right arrow keys on your keyboard to navigate cards!
      </p>
    </div>
  );
}

function LayersIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="m12 3-10 5 10 5 10-5-10-5z" />
      <path d="m2 17 10 5 10-5" />
      <path d="m2 12 10 5 10-5" />
    </svg>
  );
}
