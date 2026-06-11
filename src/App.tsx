import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  Brain, 
  Settings, 
  Sun, 
  Moon, 
  Upload, 
  Copy, 
  FileText, 
  FileCode, 
  Check, 
  Flame, 
  ArrowRight,
  BookOpen, 
  HelpCircle,
  X,
  FileUp,
  RotateCcw,
  RefreshCw,
  Library
} from "lucide-react";
import { ForgeResponse, Flashcard, KeyConcept, RevisionCard } from "./types";
import FlashcardWidget from "./components/FlashcardWidget";
import KeyConceptsWidget from "./components/KeyConceptsWidget";
import RevisionCardsWidget from "./components/RevisionCardsWidget";
import { SAMPLE_LESSON_TEXT, SAMPLE_LESSON_TITLE } from "./sampleData";

export default function App() {
  const [sourceText, setSourceText] = useState("");
  const [isForging, setIsForging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // App state theme toggle (Just aesthetic visual toggle)
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  // Active Output tab
  const [activeTab, setActiveTab] = useState<"flashcards" | "concepts" | "revision">("flashcards");

  // Synthetic Study Studio Data
  const [studyData, setStudyData] = useState<ForgeResponse | null>(null);

  // Copy-state feedbacks
  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Reference for file input clicks
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load the initial high-quality sample data automatically on mount so the studio isn't empty!
  useEffect(() => {
    // Generate pre-loaded initial state so the user is immediately met with amazing content
    // They can still replace it or forge their own!
    const initialData: ForgeResponse = {
      flashcards: [
        {
          id: "fc_1",
          question: "What is the primary difference between machine learning algorithms and standard procedural automation?",
          answer: "Procedural automation executes hardcoded logic gates, whereas machine learning exploits statistical patterns in empirical data to generalize and predict on new systems without explicit instructions."
        },
        {
          id: "fc_2",
          question: "How is the performance of a machine learning model objectively evaluated?",
          answer: "It is evaluated using utility matrices like loss minimization, predictive precision, recall rates, or absolute F1-scores."
        },
        {
          id: "fc_3",
          question: "What is the core definition and consequence of bias in model training?",
          answer: "Bias represents systematic error from approximating a dynamic phenomenon with overly simple models, leading to 'Underfitting' where the model fails to capture structural curves."
        },
        {
          id: "fc_4",
          question: "What is model variance and what issue does high variance cause?",
          answer: "Variance represents sensitivity to small fluctuations in training data. High variance causes 'Overfitting', where noise is learned perfectly but performance fails on new datasets."
        },
        {
          id: "fc_5",
          question: "Name three standard techniques architects use to mitigate model overfitting.",
          answer: "Regularization methods (L1 Lasso/L2 Ridge), dropout layers, early stopping, and robust cross-validation partitions."
        },
        {
          id: "fc_6",
          question: "In neural network equations, what are weights and what does bias represent?",
          answer: "Weights signify the relative impact of each signal in the input vector, while bias acts as a scalar baseline adjustment coefficient to offset the origin."
        },
        {
          id: "fc_7",
          question: "Write down the mathematical formula representing raw Perceptron activation before non-linearity.",
          answer: "Z = Sum(X_i * W_i) + b"
        },
        {
          id: "fc_8",
          question: "Why is the Rectified Linear Unit (ReLU) preferred over old activation functions in deep networks?",
          answer: "f(Z) = max(0, Z). It solves the 'vanishing gradient problem', allowing deep backpropagation steps to compute efficiently."
        },
        {
          id: "fc_9",
          question: "Explain the two cyclic phases of backpropagation learning.",
          answer: "1) Forward Propagation travels output layers to map initial hypothesis predictions. 2) Backpropagation implements derivatives back via the Calculus Chain Rule to shift weights."
        },
        {
          id: "fc_10",
          question: "How does the hyperparameter 'Learning Rate (Alpha)' influence optimization search?",
          answer: "If Alpha is too large, the loss oscillates wildly and may diverge. If it's too small, convergence stalls, making learning extremely slow."
        }
      ],
      keyConcepts: [
        {
          id: "kc_1",
          term: "Generalization",
          definition: "A model's capacity to output highly accurate predictions on out-of-sample data points that were completely absent from its training cycle."
        },
        {
          id: "kc_2",
          term: "Underfitting",
          definition: "A state caused by high bias where a model's complexity is too simple to represent the multidimensional shapes of data features."
        },
        {
          id: "kc_3",
          term: "Overfitting",
          definition: "A state resulting from high variance where the model memorizes raw training noise, resulting in perfect train-set logs but high validation loss."
        },
        {
          id: "kc_4",
          term: "Regularization",
          definition: "Techniques like L1 Lasso and L2 Ridge that penalize high-value weights to prevent neural structures from fitting noise."
        },
        {
          id: "kc_5",
          term: "Backpropagation",
          definition: "An algorithm using the Calculus Chain Rule to calculate gradients of loss relative to weights and biases, guiding gradient descent updates."
        },
        {
          id: "kc_6",
          term: "ReLU (Rectified Linear Unit)",
          definition: "An activation function f(Z) = max(0, Z) that ensures rapid forward propagation and prevents gradient dilution in early hidden layers."
        }
      ],
      revisionCards: [
        {
          id: "rc_1",
          title: "Generalization & Objective Metrics",
          bullets: [
            "ML seeks generalized models that solve out-of-sample test variables rather than replicating static logs.",
            "Evaluation matrices prioritize loss minimization constraints, precision/recall coordinates, and weighted F1 metrics."
          ]
        },
        {
          id: "rc_2",
          title: "The Bias-Variance Tradeoff",
          bullets: [
            "High bias translates to rigid, underfitted graphs that fail to capture general trends.",
            "High variance translates to over-flexible models that memorize specific noise artifacts.",
            "Regularization (L1/L2), Dropout, and validation splits are required to balance these two errors."
          ]
        },
        {
          id: "rc_3",
          title: "Artificial Neurons & Non-Linear Activation",
          bullets: [
            "Frank Rosenblatt's Perceptron (1957) is the base node of modern deep neural network frameworks.",
            "Inputs are multiplied by adjustable weights and adjusted by a scalar bias coefficient prior to output.",
            "Activation transformations like ReLU, Sigmoid, and Softmax inject critical non-linear mathematical attributes."
          ]
        }
      ]
    };
    setStudyData(initialData);
    setSourceText(SAMPLE_LESSON_TEXT);
  }, []);

  // Triggering backend Gemini Forging sequence
  const handleForge = async () => {
    if (!sourceText.trim()) {
      setError("Please input or paste some text first into the Source Ingest box.");
      return;
    }

    setIsForging(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch("/api/forge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceText }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
      }

      const generatedData: ForgeResponse = await response.json();
      
      // Basic client-side validation fallback
      if (!generatedData.flashcards || generatedData.flashcards.length === 0) {
        throw new Error("The AI response did not contain structured data assets. Please retry.");
      }

      setStudyData(generatedData);
      setSuccessMessage(`Successfully synthesized study aids! Generated ${generatedData.flashcards.length} Flashcards, ${generatedData.keyConcepts.length} Concepts, and ${generatedData.revisionCards.length} Revision pillars.`);
      setActiveTab("flashcards");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to contact study studio API server. Please retry.");
    } finally {
      setIsForging(false);
    }
  };

  // Attach source document logic
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === "string") {
        setSourceText(text);
        setSuccessMessage(`Imported "${file.name}" (${text.length} characters) into Source Ingest panel.`);
      }
    };
    reader.readAsText(file);
  };

  // Copy current study data in various custom schemas (.txt, .json, clipboard)
  const handleExportText = () => {
    if (!studyData) return;
    
    let textOutput = `MINDFORGE AI STUDY RECORD\n=======================\n\n`;
    
    textOutput += `[1] FLASHCARDS (${studyData.flashcards.length} Items)\n-----------------------\n`;
    studyData.flashcards.forEach((fc, idx) => {
      textOutput += `Q${idx + 1}: ${fc.question}\nA: ${fc.answer}\n\n`;
    });

    textOutput += `\n[2] KEY CONCEPTS (${studyData.keyConcepts.length} Items)\n-----------------------\n`;
    studyData.keyConcepts.forEach((kc) => {
      textOutput += `${kc.term}: ${kc.definition}\n\n`;
    });

    textOutput += `\n[3] REVISION CARDS (${studyData.revisionCards.length} Modules)\n-----------------------\n`;
    studyData.revisionCards.forEach((rc) => {
      textOutput += `## ${rc.title}\n`;
      rc.bullets.forEach((bullet) => {
        textOutput += `* ${bullet}\n`;
      });
      textOutput += `\n`;
    });

    // Create virtual download file
    const blob = new Blob([textOutput], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mindforge_study_notes.txt";
    link.click();
    URL.revokeObjectURL(url);
    showCopiedBanner("TXT");
  };

  const handleExportJson = () => {
    if (!studyData) return;
    const jsonStr = JSON.stringify(studyData, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mindforge_study_notes.json";
    link.click();
    URL.revokeObjectURL(url);
    showCopiedBanner("JSON");
  };

  const handleCopyClipboard = () => {
    if (!studyData) return;
    
    // Copy a clear visual summary to user clipboard
    let summaryText = `MindForge AI Synthesized Assets:\n`;
    summaryText += `Flashcards:\n`;
    studyData.flashcards.forEach((x, i) => {
      summaryText += ` - Q: ${x.question} | A: ${x.answer}\n`;
    });
    
    navigator.clipboard.writeText(summaryText);
    showCopiedBanner("Clipboard");
  };

  const showCopiedBanner = (type: string) => {
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? "bg-[#0B0B0F] text-zinc-100" : "bg-zinc-50 text-zinc-900"} font-sans transition-colors duration-250 pb-20`}>
      {/* Visual Ambient Violet Background Glows */}
      {isDarkMode && (
        <div id="ambient-starfield" className="absolute top-0 left-0 right-0 h-[600px] overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-250px] left-[50%] translate-x-[-50%] w-[800px] h-[500px] rounded-full bg-violet-600/10 blur-[140px]" />
          <div className="absolute top-[100px] left-[10%] w-[300px] h-[300px] rounded-full bg-indigo-500/5 blur-[100px]" />
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* UPPER UTILITY CORNER BAR */}
        <div className="flex justify-end items-center gap-4 pt-4 pb-2">
          {/* Aesthetic Toggle Info */}
          <div className="text-right hidden sm:block text-[11px] text-zinc-500 font-mono">
            <span>ENGINE: models/gemini-3.5-flash</span>
          </div>

          {/* Theme Switcher Button */}
          <button
            id="theme-switcher-btn"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-lg bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
            title={isDarkMode ? "Switch to Light UI Theme" : "Switch to Deep Dark UI Theme"}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-500" />}
          </button>

          {/* Settings cogwheel */}
          <button
            id="settings-cog-btn"
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-lg bg-zinc-900/60 hover:bg-zinc-800 border ${showSettings ? "border-violet-500 text-violet-400" : "border-zinc-800 text-zinc-400 hover:text-zinc-100"} transition-all`}
            title="MindForge Configuration Panel"
          >
            <Settings className={`w-4 h-4 ${isForging ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* SETTINGS PANEL (EXPANDABLE) */}
        {showSettings && (
          <div id="mindforge-settings-dialog" className="mb-6 p-5 rounded-xl bg-zinc-950/90 border border-zinc-800 shadow-xl max-w-xl ml-auto animate-fade-in text-xs space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-850 pb-2.5">
              <span className="font-bold text-zinc-200 uppercase tracking-wider font-mono text-[10px]">Config &amp; Workspace Secrets</span>
              <button onClick={() => setShowSettings(false)} className="text-zinc-400 hover:text-zinc-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-zinc-400 leading-relaxed font-sans">
              MindForge dynamic learning materials are calculated securely in the container backend. 
              The server employs the official <code className="text-violet-400 px-1 py-0.5 rounded bg-zinc-900">@google/genai</code> SDK utilizing the Gemini 3.5 Flash model.
            </p>

            <div className="space-y-2 pt-1">
              <div className="flex justify-between items-center bg-zinc-900/50 p-2.5 rounded border border-zinc-800/80">
                <span className="text-zinc-400 font-mono">Gemini Key API status</span>
                <span className="text-emerald-400 font-mono font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active / Injected
                </span>
              </div>
              <div className="flex justify-between items-center bg-zinc-900/50 p-2.5 rounded border border-zinc-800/80">
                <span className="text-zinc-400 font-mono">Target Flashcard Count</span>
                <span className="text-violet-400 font-mono font-medium">10 - 12 (Minimum 10)</span>
              </div>
            </div>

            <p className="text-[10px] text-zinc-500 font-sans italic text-right">
              Click the gear icon again or click Close to return to MindForge.
            </p>
          </div>
        )}

        {/* HEADER SECTION */}
        <header id="mindforge-header" className="text-center pt-8 pb-12">
          {/* Logo Brand Emblem */}
          <div className="inline-flex items-center justify-center gap-3 mb-4 px-4 py-2 rounded-full bg-violet-950/20 border border-violet-500/20 shadow-[0_0_25px_rgba(139,92,246,0.1)]">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-[0_0_15px_rgba(139,92,246,0.6)]">
              <Brain className="w-6 h-6 animate-pulse" />
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-violet-400 bg-clip-text text-transparent">
              MindForge AI
            </h1>
          </div>

          {/* Core Mantra & Subtitle Elements */}
          <div className="max-w-3xl mx-auto space-y-3.5">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
              "Transform your notes, lessons, and study materials into AI-powered flashcards, key concepts, and revision cards in seconds."
            </h2>
            
            <div className="flex items-center justify-center gap-2">
              <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-violet-500/40" />
              <p className="text-xs font-black tracking-[0.25em] text-violet-400 bg-violet-950/50 px-3 py-1 rounded-sm border border-violet-850/60 uppercase">
                LEARN LESS. REMEMBER MORE.
              </p>
              <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-violet-500/40" />
            </div>
          </div>
        </header>

        {/* MAIN BODY WORKING AREA GRID */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: SOURCE INGEST & CONTROLS (5 Cols) */}
          <section id="source-ingest-container" className="lg:col-span-5 space-y-6">
            
            <div className="rounded-2xl bg-zinc-950 border border-zinc-800 shadow-xl overflow-hidden shadow-black/80">
              
              {/* Header Box Accent */}
              <div className="px-5 py-4 border-b border-zinc-850 bg-gradient-to-r from-zinc-900 to-zinc-950 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,1)]" />
                  <h3 id="panel-title-source" className="text-xs font-mono font-bold tracking-widest text-zinc-400 uppercase">
                    SOURCE INGEST
                  </h3>
                </div>
                
                {/* Character Counter Layout */}
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${sourceText.length > 12000 ? "bg-rose-950/80 border border-rose-500 text-rose-300" : "bg-zinc-900 text-zinc-400 border border-zinc-800"}`}>
                  {sourceText.length.toLocaleString()} / 12,000 chars
                </span>
              </div>

              {/* Main Textarea Form Container */}
              <div className="p-5 space-y-4">
                <div className="relative">
                  <textarea
                    id="source-textarea"
                    value={sourceText}
                    onChange={(e) => setSourceText(e.target.value)}
                    maxLength={12500}
                    placeholder="Paste your content above to start your mastery journey."
                    className="w-full h-[360px] p-4 rounded-xl bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-600 focus:border-violet-500/60 focus:outline-none focus:ring-1 focus:ring-violet-500/20 transition-all font-sans leading-relaxed resize-none custom-scrollbar"
                  />
                  {sourceText.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-6 text-center select-none">
                      <Library className="w-10 h-10 text-zinc-700 mb-2" />
                      <p className="text-zinc-500 text-sm">
                        "Paste your content above to start your mastery journey."
                      </p>
                      <p className="text-zinc-600 text-[11px] mt-1 font-mono">
                        (Up to 12,000 characters)
                      </p>
                    </div>
                  )}
                </div>

                {/* Quick actions for Ingest Box */}
                <div className="flex items-center justify-between gap-4">
                  
                  {/* Load Premium Sample Lesson Button inside column */}
                  <button
                    id="load-sample-btn"
                    type="button"
                    onClick={() => {
                      setSourceText(SAMPLE_LESSON_TEXT);
                      setSuccessMessage("Loaded the detailed Advanced Neural Networks sample coursework. Ready for Forging!");
                    }}
                    className="text-xs text-violet-400 hover:text-violet-300 font-medium flex items-center gap-1.5 transition-all outline-none"
                    title="Load Pre-written Educational Notes on Neural Networks"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Load Sample Coursework</span>
                  </button>

                  {/* Reset text area tool */}
                  {sourceText.length > 0 && (
                    <button
                      id="clear-ingest-btn"
                      onClick={() => setSourceText("")}
                      className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1"
                      title="Clear ingest content"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                {/* ACTION BAR: File Attach & Premium Forge Button */}
                <div className="pt-2 border-t border-zinc-850/60">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    
                    {/* Attach Source Button */}
                    <div className="sm:col-span-1">
                      <button
                        id="attach-source-btn"
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 hover:border-zinc-750 transition-all outline-none"
                        title="Upload a text document (.txt/.md)"
                      >
                        <FileUp className="w-4 h-4 text-violet-400" />
                        <span>Attach File</span>
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        accept=".txt,.md,.json,.html"
                        className="hidden"
                      />
                    </div>

                    {/* Premium Violet CTA button: "Forge Study Material" */}
                    <button
                      id="forge-material-btn"
                      type="button"
                      disabled={isForging || sourceText.trim().length === 0}
                      onClick={handleForge}
                      className={`sm:col-span-2 flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-xs tracking-wider uppercase transition-all shadow-lg ${
                        sourceText.trim().length === 0 
                          ? "bg-zinc-900 text-zinc-600 border border-zinc-850 cursor-not-allowed" 
                          : "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.35)] hover:from-violet-500 hover:to-indigo-500 active:scale-95 cursor-pointer"
                      }`}
                    >
                      {isForging ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Forging Asset Layers...</span>
                        </>
                      ) : (
                        <>
                          <span>🔮 Forge Study Material</span>
                        </>
                      )}
                    </button>

                  </div>
                </div>

              </div>

              {/* Error Alert Display */}
              {error && (
                <div id="mindforge-error-message" className="mx-5 mb-5 p-3.5 rounded-lg bg-rose-950/50 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2 animate-fade-in">
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0 animate-ping" />
                  <div className="space-y-1">
                    <p className="font-bold">Execution Interrupted</p>
                    <p className="leading-relaxed text-rose-400">{error}</p>
                  </div>
                </div>
              )}

              {/* Success Notification Display */}
              {successMessage && (
                <div id="mindforge-success-message" className="mx-5 mb-5 p-3.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-[11px] text-emerald-300 flex items-start gap-2.5 animate-fade-in">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <p className="leading-relaxed">{successMessage}</p>
                </div>
              )}

            </div>

            {/* QUICK EDUCATIONAL TIPS CARD */}
            <div className="p-5 rounded-2xl bg-zinc-950/60 border border-zinc-850 text-xs text-zinc-400 space-y-3 shadow-sm">
              <span className="font-mono text-[10px] tracking-widest text-violet-400 font-bold uppercase block">HOW TO CONDUCT ACTIVE RECALL:</span>
              <ul className="space-y-2 pl-3 list-decimal list-outside marker:text-violet-500">
                <li>Input study text into the <strong>Source Ingest</strong> text field.</li>
                <li>Press <strong>Forge Study Material</strong> to start our server-backed, AI-driven asset synthesis algorithm.</li>
                <li>Navigate through generated interactive 3D Flashcards, search your dynamic glossary directory, and study speed-reading bullet pillars.</li>
              </ul>
            </div>

          </section>

          {/* RIGHT PANEL: STUDY STUDIO OUTPUT CONTAINER (7 Cols) */}
          <section id="study-studio-wrapper" className="lg:col-span-7 space-y-6">
            
            <div className="rounded-2xl bg-zinc-950 border border-zinc-800 shadow-xl overflow-hidden shadow-black/85">
              
              {/* STUDIO TITLE HEADER BAR */}
              <div className="px-6 py-5 border-b border-zinc-850 bg-gradient-to-r from-zinc-900/80 to-zinc-950 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h3 id="panel-title-studio" className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-violet-400" />
                    <span>Study Studio</span>
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Your AI-synthesized material is organized and ready for review.
                  </p>
                </div>

                {/* EXPORT OPTIONS TOP-RIGHT */}
                {studyData && (
                  <div id="studio-export-toolbar" className="flex items-center gap-2.5">
                    {copiedType === "Clipboard" ? (
                      <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 mr-1">
                        <Check className="w-3 h-3" /> Copied!
                      </span>
                    ) : copiedType === "TXT" || copiedType === "JSON" ? (
                      <span className="text-[10px] text-violet-300 font-mono flex items-center gap-1 mr-1">
                        <Check className="w-3 h-3" /> Saving...
                      </span>
                    ) : null}

                    <button
                      id="export-copy-btn"
                      onClick={handleCopyClipboard}
                      className="p-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded-lg text-zinc-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-semibold"
                      title="Copy Summary to Clipboard"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Copy All</span>
                    </button>

                    <button
                      id="export-txt-btn"
                      onClick={handleExportText}
                      className="p-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded-lg text-zinc-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-semibold"
                      title="Download as .TXT Document"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-400" />
                      <span className="hidden sm:inline">.TXT</span>
                    </button>

                    <button
                      id="export-json-btn"
                      onClick={handleExportJson}
                      className="p-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded-lg text-zinc-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-semibold"
                      title="Download clean .JSON Manifest"
                    >
                      <FileCode className="w-3.5 h-3.5 text-amber-400" />
                      <span className="hidden sm:inline">.JSON</span>
                    </button>
                  </div>
                )}
              </div>

              {/* TAB NAVIGATION SWITCHER BAR */}
              <div id="studio-navigation-toolbar" className="px-6 py-3.5 border-b border-zinc-850 bg-zinc-900/30 flex items-center justify-between">
                
                <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-850 w-full sm:w-auto">
                  
                  {/* Tab Flashcards */}
                  <button
                    id="tab-flashcards-btn"
                    onClick={() => setActiveTab("flashcards")}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      activeTab === "flashcards"
                        ? "bg-violet-950/80 border border-violet-800 text-violet-200 shadow-sm"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850/60"
                    }`}
                  >
                    <span>Flashcards</span>
                    {studyData?.flashcards && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-900/50 text-violet-400 font-mono">
                        {studyData.flashcards.length}
                      </span>
                    )}
                  </button>

                  {/* Tab Key Concepts */}
                  <button
                    id="tab-concepts-btn"
                    onClick={() => setActiveTab("concepts")}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      activeTab === "concepts"
                        ? "bg-violet-950/80 border border-violet-800 text-violet-200 shadow-sm"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850/60"
                    }`}
                  >
                    <span>Key Concepts</span>
                    {studyData?.keyConcepts && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-900/50 text-violet-400 font-mono">
                        {studyData.keyConcepts.length}
                      </span>
                    )}
                  </button>

                  {/* Tab Revision Cards */}
                  <button
                    id="tab-revision-btn"
                    onClick={() => setActiveTab("revision")}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      activeTab === "revision"
                        ? "bg-violet-950/80 border border-violet-800 text-violet-200 shadow-sm"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850/60"
                    }`}
                  >
                    <span>Revision Cards</span>
                    {studyData?.revisionCards && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-900/50 text-violet-400 font-mono">
                        {studyData.revisionCards.length}
                      </span>
                    )}
                  </button>

                </div>

                <div className="hidden md:block">
                  {isForging && (
                    <span className="text-[11px] text-violet-400 font-mono flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Processing source text...
                    </span>
                  )}
                </div>

              </div>

              {/* STUDIO OUTPUT WORKSPACE AREA */}
              <div className="p-6 md:p-8">
                {isForging ? (
                  // Gorgeous Loading Screen while Gemini parses variables
                  <div id="studio-loading-state" className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
                      <Brain className="w-6 h-6 text-violet-400 absolute inset-0 m-auto animate-pulse" />
                    </div>
                    <div className="space-y-1.5 max-w-sm">
                      <h4 className="text-zinc-200 font-bold text-sm tracking-wide">Forging Study Deliverables</h4>
                      <p className="text-xs text-zinc-500 leading-relaxed">
                        Calling server-side Gemini 3.5 AI to map structured schemas, generate active-recall Q/A sets, and summarize core chapters.
                      </p>
                    </div>
                  </div>
                ) : (
                  // Loaded State Display
                  <div id="studio-active-tab-container" className="animate-fade-in">
                    {studyData ? (
                      <>
                        {activeTab === "flashcards" && (
                          <div className="animate-fade-in">
                            <FlashcardWidget cards={studyData.flashcards} />
                          </div>
                        )}
                        {activeTab === "concepts" && (
                          <div className="animate-fade-in">
                            <KeyConceptsWidget concepts={studyData.keyConcepts} />
                          </div>
                        )}
                        {activeTab === "revision" && (
                          <div className="animate-fade-in">
                            <RevisionCardsWidget revisionCards={studyData.revisionCards} />
                          </div>
                        )}
                      </>
                    ) : (
                      // Empty Default State
                      <div id="studio-empty-state" className="flex flex-col items-center justify-center py-24 text-center space-y-4">
                        <div id="empty-studios-emblem" className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600">
                          <Library className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-zinc-400 font-bold text-sm">Study Studio is Empty</h4>
                          <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                            Load one of our premium educational coursework materials or insert your customized notes, then trigger the forge button.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>

          </section>

        </main>

        {/* INTEGRATED HISTORICAL LOGS FOOTER */}
        <footer id="mindforge-system-footer" className="mt-16 pt-8 border-t border-zinc-900 text-center text-xs text-zinc-500 font-sans space-y-4">
          <p>
            MindForge AI Study Syndicate &bull; Powered securely by Google Gemini 3.5 Flash server-side.
          </p>
          <div className="flex justify-center items-center gap-3">
            <span className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800/60 font-mono text-[9px] text-zinc-400">
              UTC TIME: 2026-06-11
            </span>
            <span className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800/60 font-mono text-[9px] text-zinc-400">
              PORT: 3000
            </span>
          </div>
        </footer>

      </div>
    </div>
  );
}
