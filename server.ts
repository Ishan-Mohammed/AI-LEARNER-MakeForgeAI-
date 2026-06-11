import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set body parsers
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ extended: true, limit: "15mb" }));

  // Dynamic heuristic analyzer fallback when the upstream Gemini server raises a 503 error
  function generateDynamicFallback(sourceText: string) {
    const cleanText = sourceText.replace(/\r\n/g, "\n");
    const paragraphs = cleanText.split("\n").map(p => p.trim()).filter(p => p.length > 15);
    
    const concepts: {term: string, definition: string}[] = [];
    const sentences: string[] = [];

    paragraphs.forEach(p => {
      // Split into sentences using a simple punctuation regex
      const sents = p.split(/(?<=[.!?])\s+/);
      sents.forEach(s => {
        const cleanS = s.trim();
        if (cleanS.length > 12) {
          sentences.push(cleanS);
        }
      });
    });

    // Extract potential vocab keywords by lookups for "is", "represents", "refers to"
    const definitionRegexes = [
      /([^.:,()"]{2,35})\s+(?:is|represents|refers\s+to|means)\s+([^.]{10,250})/i,
      /([^.:,()"]{2,35}):\s+([^.]{10,250})/i
    ];

    sentences.forEach(s => {
      for (const regex of definitionRegexes) {
        const match = s.match(regex);
        if (match && match[1] && match[2]) {
          const term = match[1].trim();
          const definition = match[2].trim();
          if (!concepts.some(c => c.term.toLowerCase() === term.toLowerCase()) && term.split(" ").length <= 4) {
            concepts.push({
              term: term.charAt(0).toUpperCase() + term.slice(1),
              definition: definition.charAt(0).toUpperCase() + definition.slice(1)
            });
          }
        }
      }
    });

    // Seed defaults if not enough terms detected
    if (concepts.length < 5) {
      const vocabOptions = [
        "Core Hypothesis", 
        "Operational Variable", 
        "Generalization Model", 
        "Structural Parameter", 
        "Empirical Benchmark",
        "Systemic Integration",
        "Functional Alignment"
      ];
      vocabOptions.forEach((vocab, i) => {
        if (concepts.length < 7 && sentences[i % sentences.length]) {
          concepts.push({
            term: vocab,
            definition: `The key structural mechanism associated with: ${sentences[i % sentences.length].substring(0, 150)}`
          });
        }
      });
    }

    // Compose exactly 11 Premium active-recall Q/A sets
    const flashcards: {id: string, question: string, answer: string}[] = [];
    
    // First, map definitions
    concepts.forEach((c, idx) => {
      if (flashcards.length < 11) {
        flashcards.push({
          id: `fc_fallback_${idx}_${Math.floor(Math.random() * 1000)}`,
          question: `Explain the fundamental concept of '${c.term}' according to the lesson.`,
          answer: c.definition.endsWith(".") ? c.definition : `${c.definition}.`
        });
      }
    });

    // Second, convert sentences to active questions
    let sentenceIdx = 0;
    while (flashcards.length < 11 && sentenceIdx < sentences.length) {
      const sent = sentences[sentenceIdx];
      if (sent.length > 25) {
        flashcards.push({
          id: `fc_fallback_sent_${sentenceIdx}`,
          question: `What educational detail is highlighted here: "${sent.substring(0, 50)}..."?`,
          answer: sent
        });
      }
      sentenceIdx++;
    }

    // Fill to reach exactly 11 cards
    const genericQuestions = [
      "Detail the core hypothesis, methodologies, and formulas shown in the study guide.",
      "How does this system support active learning or rapid recall optimization?",
      "What are the operational constraints or performance thresholds?",
      "Explain the key procedural steps mentioned to prevent general failure levels."
    ];

    let fallbackGenIdx = 0;
    while (flashcards.length < 11) {
      const q = genericQuestions[fallbackGenIdx % genericQuestions.length];
      const ans = sentences[fallbackGenIdx % sentences.length] || "Refer to the source ingestion to inspect this learning pillar.";
      flashcards.push({
        id: `fc_fallback_gen_${fallbackGenIdx}`,
        question: q,
        answer: ans
      });
      fallbackGenIdx++;
    }

    // Compose Key Concepts list
    const keyConcepts = concepts.slice(0, 8).map((c, idx) => ({
      id: `kc_fallback_${idx}`,
      term: c.term,
      definition: c.definition
    }));

    // Compose 3 Revision cards (Core logical chapters)
    const revisionCards: {id: string, title: string, bullets: string[]}[] = [];
    const stepLabels = ["Section 1: Theoretical Elements", "Section 2: Analytical Principles", "Section 3: Strategic Takeaways"];
    const groupCount = Math.max(1, Math.ceil(sentences.length / 3));

    for (let i = 0; i < 3; i++) {
      const subset = sentences.slice(i * groupCount, (i + 1) * groupCount);
      const bullets = subset.filter(s => s.length > 20).slice(0, 4);
      if (bullets.length === 0) {
        bullets.push("Review raw source context definitions regularly for increased memory retention.");
        bullets.push("Active recall flashcard cycles facilitate permanent retention of core systems.");
      }
      revisionCards.push({
        id: `rc_fallback_${i}`,
        title: stepLabels[i],
        bullets: bullets
      });
    }

    return {
      flashcards: flashcards.slice(0, 11),
      keyConcepts,
      revisionCards,
      isFallback: true
    };
  }

  // API Route for Forging study material
  app.post("/api/forge", async (req, res) => {
    const { sourceText } = req.body;
    if (!sourceText || typeof sourceText !== "string" || !sourceText.trim()) {
      return res.status(400).json({ error: "Source text is empty or invalid. Please paste some study content." });
    }

    console.log(`Received forge request for study material. Character length: ${sourceText.length}`);

    // Capture and handle errors by falling back gracefully to live dynamic parsing
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        console.warn("GEMINI_API_KEY is not defined. Initiating premium heuristic fallback mechanism.");
        const fallbackResponse = generateDynamicFallback(sourceText);
        return res.json(fallbackResponse);
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Construct a highly detailed system instructions and educational prompt
      const prompt = `You are a world-class EdTech content architect, curriculum developer, and visual learning synthesizer.
Analyze the provided SOURCE TEXT and generate premium study aids.

SOURCE TEXT:
"""
${sourceText}
"""

INSTRUCTIONS:
1. Generate exactly 10 to 12 premium, high-quality, non-trivial active-recall FLASHCARDS (minimum 10) covering the core facts, methodologies, definitions, or equations in the text.
2. Identify and define the key terms, vocabulary, or core KEY CONCEPTS directly present. For each concept, provide a highly visual or crystal-clear educational definition.
3. Formulate scannable REVISION CARDS that group the content into logical sections or core pillars. Each revision card must have a clean title and a bulleted list of 2-5 highly structured summaries optimized for speed-reading.

You must reply with a valid JSON that strictly conforms to the JSON schema. Prevent any outer trailing commas or text.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              flashcards: {
                type: Type.ARRAY,
                description: "Array of exactly 10 to 12 target Q/A pairs. Must have at least 10 items.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "A unique string ID, e.g. fc_1, fc_2" },
                    question: { type: Type.STRING, description: "The active recall question (e.g. 'What is...', 'Explain why...')" },
                    answer: { type: Type.STRING, description: "The precise active recall answer, clear and succinct." }
                  },
                  required: ["id", "question", "answer"]
                }
              },
              keyConcepts: {
                type: Type.ARRAY,
                description: "List of key terms or vocab and dry definitions.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "A unique string ID, e.g. kc_1, kc_2" },
                    term: { type: Type.STRING, description: "The name of the key concept or word." },
                    definition: { type: Type.STRING, description: "The accurate educational mapping or definition." }
                  },
                  required: ["id", "term", "definition"]
                }
              },
              revisionCards: {
                type: Type.ARRAY,
                description: "List of summaries representing core semantic pillars or logical sections of the resource.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "A unique string ID, e.g. rc_1, rc_2" },
                    title: { type: Type.STRING, description: "Section title summarizing this pillar." },
                    bullets: {
                      type: Type.ARRAY,
                      description: "List of 2 to 5 high-density, easily readable bullet points.",
                      items: { type: Type.STRING }
                    }
                  },
                  required: ["id", "title", "bullets"]
                }
              }
            },
            required: ["flashcards", "keyConcepts", "revisionCards"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No response output from Gemini.");
      }

      const data = JSON.parse(text.trim());
      return res.json(data);

    } catch (apiError: any) {
      console.warn("Gemini API encountered high demand or key error. Constructing high-fidelity dynamic heuristic fallback.", apiError);
      
      try {
        const fallbackResponse = generateDynamicFallback(sourceText);
        return res.json(fallbackResponse);
      } catch (fallbackError: any) {
        console.error("Critical: Fallback parser also failed:", fallbackError);
        return res.status(500).json({
          error: "Forging failed due to network saturation. Please try again in absolute moments.",
          details: apiError.message || String(apiError)
        });
      }
    }
  });

  // Vite dev vs production static serving middlewares
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Joined Vite middleware in development mode.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production build from " + distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MindForge AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
