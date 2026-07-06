import { GoogleGenAI, Type } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
app.use(express.json({ limit: "5mb" }));

const PORT = 3000;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Retry & multi-model fallback wrapper for transient errors or high demand
async function callGeminiWithRetry(callFn: (modelName: string) => Promise<any>, retries = 3, delayMs = 1000) {
  const candidateModels = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
  let lastError: any = null;

  for (let attempt = 0; attempt < retries; attempt++) {
    const modelToUse = candidateModels[attempt % candidateModels.length];
    try {
      return await callFn(modelToUse);
    } catch (err: any) {
      lastError = err;
      const isTransient =
        err.status === 503 ||
        err.statusCode === 503 ||
        (err.message && (err.message.includes("503") || err.message.includes("high demand") || err.message.includes("UNAVAILABLE") || err.message.includes("RESOURCE_EXHAUSTED")));

      if (isTransient && attempt < retries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        delayMs *= 1.5;
      } else if (!isTransient) {
        throw err;
      }
    }
  }
  throw lastError;
}

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "EduGenie Backend" });
});

// 1. Question Answering API
app.post("/api/answer", async (req, res) => {
  try {
    const { question, context } = req.body;
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "Question prompt is required." });
    }

    const ai = getAiClient();
    const prompt = `You are EduGenie, an expert, enthusiastic, and encouraging personal AI tutor.
Answer the following student question with high factual accuracy, clarity, and helpful educational context.

Question: "${question}"
${context ? `Additional Context/Subject: "${context}"` : ""}

Provide your response in JSON format matching this structure:
{
  "answer": "Direct, clear, concise answer to the question",
  "explanation": "Engaging educational context, interesting key facts, and why this topic matters",
  "keyFacts": ["Fact 1", "Fact 2", "Fact 3"],
  "followUpQuestions": ["Suggested follow-up question 1", "Suggested follow-up question 2", "Suggested follow-up question 3"]
}`;

    const response = await callGeminiWithRetry((modelName) =>
      ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              keyFacts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              followUpQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["answer", "explanation", "keyFacts", "followUpQuestions"],
          },
        },
      })
    );

    const resultText = response.text || "{}";
    const parsed = JSON.parse(resultText);
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/answer:", error);
    res.status(500).json({
      error: error.message || "Failed to generate answer.",
    });
  }
});

// 2. Concept Explanation API
app.post("/api/explain", async (req, res) => {
  try {
    const { concept, level = "intermediate" } = req.body;
    if (!concept || typeof concept !== "string") {
      return res.status(400).json({ error: "Concept name is required." });
    }

    const ai = getAiClient();
    const prompt = `You are EduGenie, an AI tutor specializing in breaking down complex concepts.
Explain the concept: "${concept}" for a target learning level of "${level}".

Return JSON format with:
{
  "concept": "${concept}",
  "summary": "High-level definition or summary",
  "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  "analogy": "A memorable real-world analogy to make it easy to understand",
  "realWorldExample": "Concrete practical example or application",
  "stepByStepBreakdown": [
    { "step": "1. Core Foundation", "description": "Explanation..." },
    { "step": "2. How It Works", "description": "Explanation..." },
    { "step": "3. Practical Significance", "description": "Explanation..." }
  ]
}`;

    const response = await callGeminiWithRetry((modelName) =>
      ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              concept: { type: Type.STRING },
              summary: { type: Type.STRING },
              keyTakeaways: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              analogy: { type: Type.STRING },
              realWorldExample: { type: Type.STRING },
              stepByStepBreakdown: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    step: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ["step", "description"],
                },
              },
            },
            required: [
              "concept",
              "summary",
              "keyTakeaways",
              "analogy",
              "realWorldExample",
              "stepByStepBreakdown",
            ],
          },
        },
      })
    );

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/explain:", error);
    res.status(500).json({ error: error.message || "Failed to explain concept." });
  }
});

// 3. Educational Text Summarizer API
app.post("/api/summarize", async (req, res) => {
  try {
    const { text, mode = "standard" } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Text content is required." });
    }

    const ai = getAiClient();
    const prompt = `You are EduGenie's Summarization Engine.
Summarize the following educational text or study material:
"""
${text}
"""

Return JSON format:
{
  "summary": "Clear executive summary of the text",
  "bulletPoints": ["Key point 1", "Key point 2", "Key point 3"],
  "keyVocabulary": [
    { "term": "Term 1", "definition": "Definition 1" },
    { "term": "Term 2", "definition": "Definition 2" }
  ],
  "oneLineTakeaway": "Single sentence core insight"
}`;

    const response = await callGeminiWithRetry((modelName) =>
      ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              bulletPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              keyVocabulary: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING },
                  },
                  required: ["term", "definition"],
                },
              },
              oneLineTakeaway: { type: Type.STRING },
            },
            required: ["summary", "bulletPoints", "keyVocabulary", "oneLineTakeaway"],
          },
        },
      })
    );

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/summarize:", error);
    res.status(500).json({ error: error.message || "Failed to summarize text." });
  }
});

// 4. AI-Powered Quiz Generation API
app.post("/api/quiz", async (req, res) => {
  try {
    const { topic, questionCount = 5, difficulty = "medium" } = req.body;
    if (!topic || typeof topic !== "string") {
      return res.status(400).json({ error: "Quiz topic is required." });
    }

    const ai = getAiClient();
    const prompt = `You are EduGenie's Quiz Generator.
Create a ${questionCount}-question multiple-choice quiz on the topic: "${topic}" with difficulty level "${difficulty}".

Ensure questions are engaging, educational, and accurately test conceptual understanding.

Return JSON format:
{
  "title": "${topic} Assessment Quiz",
  "topic": "${topic}",
  "difficulty": "${difficulty}",
  "questions": [
    {
      "id": 1,
      "question": "Question text...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Why Option A is correct...",
      "hint": "Useful hint if student needs help"
    }
  ]
}`;

    const response = await callGeminiWithRetry((modelName) =>
      ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              topic: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.INTEGER },
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    hint: { type: Type.STRING },
                  },
                  required: ["id", "question", "options", "correctIndex", "explanation", "hint"],
                },
              },
            },
            required: ["title", "topic", "difficulty", "questions"],
          },
        },
      })
    );

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/quiz:", error);
    res.status(500).json({ error: error.message || "Failed to generate quiz." });
  }
});

// 5. Personalized Learning Path Recommendations API
app.post("/api/recommendations", async (req, res) => {
  try {
    const { topic, goal = "mastery" } = req.body;
    if (!topic || typeof topic !== "string") {
      return res.status(400).json({ error: "Learning topic/goal is required." });
    }

    const ai = getAiClient();
    const prompt = `You are EduGenie, a personalized learning advisor.
Generate a comprehensive structured learning roadmap and progression path for learning: "${topic}" with goal: "${goal}".

Cover Beginner, Intermediate, and Advanced stages. Include study recommendations, key competencies, and practical hands-on project ideas.

Return JSON format:
{
  "title": "Mastery Path for ${topic}",
  "topic": "${topic}",
  "estimatedDuration": "e.g., 6-8 Weeks (4 hrs/week)",
  "overview": "Encouraging overview of what student will achieve...",
  "roadmap": [
    {
      "stage": "Beginner",
      "subtitle": "Foundations & Core Principles",
      "estimatedTime": "1-2 Weeks",
      "topics": ["Topic 1", "Topic 2", "Topic 3"],
      "recommendedProjects": ["Simple Project 1", "Simple Project 2"],
      "keySkillsGained": ["Skill A", "Skill B"]
    },
    {
      "stage": "Intermediate",
      "subtitle": "Practical Application & Problem Solving",
      "estimatedTime": "2-3 Weeks",
      "topics": ["Topic 1", "Topic 2", "Topic 3"],
      "recommendedProjects": ["Intermediate Project 1"],
      "keySkillsGained": ["Skill C", "Skill D"]
    },
    {
      "stage": "Advanced",
      "subtitle": "Expertise, Optimization & Specialization",
      "estimatedTime": "2-3 Weeks",
      "topics": ["Topic 1", "Topic 2"],
      "recommendedProjects": ["Advanced Capstone Project"],
      "keySkillsGained": ["Skill E", "Skill F"]
    }
  ],
  "studyTips": ["Tip 1", "Tip 2", "Tip 3"],
  "recommendedResources": ["Resource/Book/Course 1", "Resource/Tool 2"]
}`;

    const response = await callGeminiWithRetry((modelName) =>
      ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              topic: { type: Type.STRING },
              estimatedDuration: { type: Type.STRING },
              overview: { type: Type.STRING },
              roadmap: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stage: { type: Type.STRING },
                    subtitle: { type: Type.STRING },
                    estimatedTime: { type: Type.STRING },
                    topics: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    recommendedProjects: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    keySkillsGained: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    "stage",
                    "subtitle",
                    "estimatedTime",
                    "topics",
                    "recommendedProjects",
                    "keySkillsGained",
                  ],
                },
              },
              studyTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommendedResources: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "title",
              "topic",
              "estimatedDuration",
              "overview",
              "roadmap",
              "studyTips",
              "recommendedResources",
            ],
          },
        },
      })
    );

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/recommendations:", error);
    res.status(500).json({ error: error.message || "Failed to generate learning roadmap." });
  }
});

// Serve Vite frontend in dev & static build in prod
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduGenie server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
