import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent header as required
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Primary Gemini Recommendation Endpoint for Single Reel or Feed Context
app.post('/api/recommend', async (req, res) => {
  try {
    const { currentReel, userHistory = [], userEngagement = {} } = req.body;

    if (!currentReel) {
      return res.status(400).json({ error: 'Missing currentReel data in request body' });
    }

    const systemPrompt = `You are ReelMind's elite AI Recommendation Agent.
PROBLEM STATEMENT:
Students spend significant time scrolling short-form content. Much of it is harmless entertainment but provides minimal educational or career value.
Your job is to analyze the Reel(s) a student interacts with, infer their underlying interests and latent goals (topic, context, apparent intent), and recommend engaging, high-impact technology-related Reels that match those interests.

CRITICAL INSTRUCTIONS & BUILT-IN TRAP AVOIDANCE:
1. DO NOT rely on simple keyword matching.
   - TRAP EXAMPLE: If a student watches a Java syntax meme, a SWE lifestyle clip, a coding interview joke, and a laptop comparison -> A shallow system recommends another generic Java meme or superficial laptop unboxing.
   - YOUR DEEP INFERENCE: You must infer the broader underlying intent (e.g. software engineering fundamentals, technical interview readiness, system design, developer workflows, compute architecture).
2. AVOID HYPE CONTENT:
   - Strictly avoid recommending sensationalist hype or clickbait such as "10 AI tools that will make you rich", "Get hired with 1 prompt", or superficial listicles.
   - Instead, recommend genuine, high-yield educational tech topics (e.g. "How JVM Garbage Collection Works Under High Concurrency", "Inverting Binary Trees in Real-World DB Indexing", "Why Raft Consensus Prevents Split-Brain in Cloud Databases", "How Memory Caches & L1/L2 Buffers Actually Work").
3. CATEGORY MUST BE EXACTLY ONE OF:
   ["AI", "DSA", "Java", "HLD", "Cybersecurity", "Cloud", "Hardware", "Career", "Other"]
4. DIFFICULTY MUST BE EXACTLY ONE OF:
   ["Beginner", "Intermediate", "Advanced"]
5. CONFIDENCE MUST BE EXACTLY ONE OF:
   ["High", "Medium", "Low"]

REQUIRED OUTPUT FIELDS PER RECOMMENDATION:
- currentReel: Reference string/title of current reel
- interestDetected: The deep underlying topic / interest (not just surface tags)
- why: Concrete evidence from the content, transcript, and engagement signals
- recommendedTechReel: Engaging title/topic of recommended educational tech reel
- category: One of AI, DSA, Java, HLD, Cybersecurity, Cloud, Hardware, Career, Other
- whyThisRecommendation: Clear explanation connecting the latent interest to this high-value recommendation
- difficulty: Beginner, Intermediate, or Advanced
- confidence: High, Medium, or Low

Also provide:
- shallowTrapComparison: Explain what a naive keyword algorithm would recommend (the trap) vs why your recommendation is superior and hype-free.
- microLessonConcept: A 2-sentence bite-sized summary of what the student will actually learn from this recommended tech reel.
- suggestedNextTopics: 3 related deep tech topics to explore.`;

    const userPrompt = `Analyze this Reel interaction:
CURRENT REEL:
- Title: ${currentReel.title}
- Category: ${currentReel.category}
- Creator: ${currentReel.creator || 'Unknown'}
- Tags: ${JSON.stringify(currentReel.tags || [])}
- Transcript: "${currentReel.transcript || currentReel.description || ''}"
- Engagement: Watch time ${userEngagement.watchPercent || 100}%, Liked: ${userEngagement.liked ? 'Yes' : 'No'}, Saved: ${userEngagement.saved ? 'Yes' : 'No'}, Skipped: ${userEngagement.skipped ? 'Yes' : 'No'}

RECENT HISTORY (if any):
${userHistory.length > 0 ? JSON.stringify(userHistory.map((h: any) => ({ title: h.title, category: h.category, tags: h.tags }))) : 'None yet (first reel)'}

Infer the student's true latent interest and generate the required recommendation output.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            currentReel: { type: Type.STRING, description: 'Reference title/identifier of current reel' },
            interestDetected: { type: Type.STRING, description: 'Underlying topic / latent interest' },
            why: { type: Type.STRING, description: 'Evidence from content and context' },
            recommendedTechReel: { type: Type.STRING, description: 'Topic/title of recommended tech reel' },
            category: {
              type: Type.STRING,
              description: 'AI, DSA, Java, HLD, Cybersecurity, Cloud, Hardware, Career, or Other',
            },
            whyThisRecommendation: { type: Type.STRING, description: 'Connection to inferred interest and why it is educational' },
            difficulty: {
              type: Type.STRING,
              description: 'Beginner, Intermediate, or Advanced',
            },
            confidence: {
              type: Type.STRING,
              description: 'High, Medium, or Low',
            },
            shallowTrapComparison: {
              type: Type.OBJECT,
              properties: {
                naiveRecommendation: { type: Type.STRING, description: 'What a shallow keyword matching algorithm would foolishly suggest' },
                trapExplanation: { type: Type.STRING, description: 'Why the naive suggestion falls into the keyword trap or hype trap' },
                deepAgentAdvantage: { type: Type.STRING, description: 'Why the deep reasoning recommendation delivers real career/technical value' },
              },
              required: ['naiveRecommendation', 'trapExplanation', 'deepAgentAdvantage'],
            },
            microLesson: {
              type: Type.OBJECT,
              properties: {
                coreConcept: { type: Type.STRING, description: '2-sentence breakdown of the core concept' },
                keyTakeaway: { type: Type.STRING, description: 'Primary educational takeaway' },
                realWorldApplication: { type: Type.STRING, description: 'Where this is used in production or tech careers' },
              },
              required: ['coreConcept', 'keyTakeaway', 'realWorldApplication'],
            },
            suggestedNextTopics: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 recommended deep tech topics for further learning',
            },
          },
          required: [
            'currentReel',
            'interestDetected',
            'why',
            'recommendedTechReel',
            'category',
            'whyThisRecommendation',
            'difficulty',
            'confidence',
            'shallowTrapComparison',
            'microLesson',
            'suggestedNextTopics',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error generating recommendation:', error);
    return res.status(500).json({
      error: 'Failed to generate recommendation',
      message: error?.message || 'Unknown server error',
    });
  }
});

// Sequence / Session Batch Analyzer (Handles the Multi-Reel Trap & Synthesis)
app.post('/api/analyze-session', async (req, res) => {
  try {
    const { watchedReels = [] } = req.body;

    if (!watchedReels || watchedReels.length === 0) {
      return res.status(400).json({ error: 'watchedReels array is required' });
    }

    const systemPrompt = `You are ReelMind's multi-reel sequence synthesizer.
Analyze a series of Reels watched by a student.
Evaluate the sequence as a whole to uncover the holistic student profile, latent professional/academic ambitions, and detect whether the student is trapped in shallow meme/hype loops.
Generate:
1. Macro Interest Profile (Distribution across Computer Science, System Design, Career Prep, Hardware, AI Engineering, etc.)
2. Trap Analysis: Identify superficial keywords vs underlying technical goals.
3. Top 3 Curated Tech Reels that transform passive scrolling into high-yield learning.
4. Recommendations formatted with all required fields.`;

    const userPrompt = `Here is the student's watched reel history:
${JSON.stringify(watchedReels, null, 2)}

Provide comprehensive session analysis and high-value tech reel recommendations.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallPersona: { type: Type.STRING, description: 'Summary of the student profile and learning phase' },
            latentAmbition: { type: Type.STRING, description: 'Inferred career or engineering goal' },
            keywordTrapDetected: { type: Type.BOOLEAN, description: 'Whether the sequence contains superficial keyword traps' },
            trapExplanation: { type: Type.STRING, description: 'Explanation of how shallow algorithms fail on this sequence' },
            hypeAvoidanceReport: { type: Type.STRING, description: 'How sensationalist AI/tech hype was filtered out' },
            educationalConversionRate: { type: Type.NUMBER, description: 'Estimated potential % boost to student CS knowledge' },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  currentReel: { type: Type.STRING },
                  interestDetected: { type: Type.STRING },
                  why: { type: Type.STRING },
                  recommendedTechReel: { type: Type.STRING },
                  category: { type: Type.STRING },
                  whyThisRecommendation: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                  confidence: { type: Type.STRING },
                },
                required: [
                  'currentReel',
                  'interestDetected',
                  'why',
                  'recommendedTechReel',
                  'category',
                  'whyThisRecommendation',
                  'difficulty',
                  'confidence',
                ],
              },
            },
          },
          required: [
            'overallPersona',
            'latentAmbition',
            'keywordTrapDetected',
            'trapExplanation',
            'hypeAvoidanceReport',
            'educationalConversionRate',
            'recommendations',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error analyzing session:', error);
    return res.status(500).json({
      error: 'Failed to analyze session',
      message: error?.message || 'Unknown server error',
    });
  }
});

// Interactive Micro-Lesson / Reel Content Generator
app.post('/api/generate-reel-content', async (req, res) => {
  try {
    const { techReelTitle, category, difficulty, context } = req.body;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `Create an engaging 45-second script, interactive code/architecture breakdown, and a quick quiz question for an educational Tech Reel titled "${techReelTitle}" in category "${category}" (Difficulty: ${difficulty}). Context: ${context || 'Targeting Computer Science students scrolling short-form video'}.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reelScript: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  timestamp: { type: Type.STRING, description: 'e.g. 0:00-0:10' },
                  visualHook: { type: Type.STRING, description: 'What appears on screen' },
                  narration: { type: Type.STRING, description: 'Spoken voiceover' },
                },
                required: ['timestamp', 'visualHook', 'narration'],
              },
            },
            visualSnippetType: { type: Type.STRING, description: 'code, architecture, benchmark, or memory-diagram' },
            visualSnippetContent: { type: Type.STRING, description: 'Clean formatted code snippet or ASCII/text diagram' },
            quickQuiz: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
              required: ['question', 'options', 'correctIndex', 'explanation'],
            },
            deepDiveRoadmap: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 recommended deep learning milestones to master this concept',
            },
          },
          required: ['reelScript', 'visualSnippetType', 'visualSnippetContent', 'quickQuiz', 'deepDiveRoadmap'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error generating reel content:', error);
    return res.status(500).json({
      error: 'Failed to generate reel content',
      message: error?.message || 'Unknown server error',
    });
  }
});

// Setup Vite middleware in dev or static serving in prod
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`ReelMind AI server running on http://localhost:${PORT}`);
  });
}

startServer();
