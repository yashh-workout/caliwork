import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely (lazy init to prevent starting crashes if key is empty)
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured or still matches placeholder.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// System Oracle Coach Endpoint
app.post("/api/oracle-coach", async (req, res) => {
  const { profile, logs, customExercises } = req.body;

  const systemPrompt = `You are the "Solo Leveling System Oracle", the cold, calculating, but deeply encouraging game-like status-engine governing the Hunter's transition from E-Rank beginner to S-Rank master of Calisthenics, Strength, and Arm Wrestling.
The user is a special Hybrid Athlete who:
1. Lifts weights 4-6 days a week (and integrates these short calisthenics sessions seamlessly).
2. Plays Cricket as a Fast Bowler (high explosive arm/leg output, highly active, matches 2-3 evenings/week). We must prevent overtraining of shoulders and elbows!
3. Is learning calisthenics from scratch (aiming for Muscle-Ups & Human Flag).
4. Is tracking arm-wrestling static strength.

Current Profile state:
- Name: ${profile?.name || "The Hunter"}
- Level: ${profile?.level || 1}
- Rank: ${profile?.rank || "E-Rank"}
- Stats: Strength ${profile?.stats?.strength || 10}, Agility ${profile?.stats?.agility || 10}, Resolve ${profile?.stats?.resolve || 10}, Skill ${profile?.stats?.skill || 10}

Recent Training Logs:
${JSON.stringify(logs || [], null, 2)}

Custom Metrics Registered:
${JSON.stringify(customExercises || [], null, 2)}

Provide a "SYSTEM STATUS DEBRIEF" in a crisp, sleek, gaming RPG format.
Avoid fluffy intros or marketing sales-pitching. Speak like a cold, structured interface ("System Alert", "[HUNTER SPECIFICS EVALUATED]").
Structure your response in Markdown with:
1. **[SYSTEM EVALUATION]**: Talk directly about their current level, improvements, PR completions, and fast bowler arm loading. Warn them about elbow/shoulder tendonitis from fast bowling combined with static dead hangs, and suggest ideal times to train Calisthenics (e.g. after weights, and NOT right before high-intensity bowling).
2. **[SHADOW MONARCH ORDERS]**: Give them 2 specific, actionable quest guidelines based on their data.
3. **[BONUS PASSIVE SKILL UNLOCKED]**: Unleash a fun, fitting custom RPG Passive Skill name based on their fast bowler or arm wrestling attributes (e.g. "Elbow of the Tempest", "Frictional Grip", "Wind-Up Catapult") with short descriptive flavor text.`;

  // --- Multi-Tier API attempt with robust fallback ---
  try {
    const ai = getAi();
    // TIER 1: Main model
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: systemPrompt,
        config: { temperature: 0.8 }
      });
      if (response && response.text) {
        return res.json({ text: response.text });
      }
    } catch (tier1Error: any) {
      console.warn("Tier 1 generation stalled. Retrofitting TIER 2 model...");
      
      // TIER 2: Alternate resilient model fallback
      const altResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: systemPrompt,
        config: { temperature: 0.7 }
      });
      if (altResponse && altResponse.text) {
        return res.json({ text: altResponse.text });
      }
    }
  } catch (apiError: any) {
    console.error("Gemini API limits tripped. Starting offline local tactical rule module fallback:", apiError?.message || apiError);
  }

  // TIER 3: Absolute local status engine fallback (Perfect offline RPG replication)
  const name = profile?.name || "The Hunter";
  const lvl = profile?.level || 1;
  const rank = profile?.rank || "Rank E Beginner";
  const str = profile?.stats?.strength || 10;
  const agi = profile?.stats?.agility || 10;
  const resVal = profile?.stats?.resolve || 10;
  const skl = profile?.stats?.skill || 10;

  // Read logs to generate clever statistics
  const totalLogsCount = logs ? logs.length : 0;
  const prLogs = logs ? logs.filter((l: any) => l.isPR) : [];
  const prCount = prLogs.length;

  let pushupMax = 0;
  let hangMax = 0;
  let plankMax = 0;
  let dumbbellMax = 0;

  if (logs) {
    logs.forEach((l: any) => {
      const val = Number(l.value) || 0;
      const exName = (l.exerciseName || "").toLowerCase();
      if (exName.includes("push")) pushupMax = Math.max(pushupMax, val);
      if (exName.includes("hang")) hangMax = Math.max(hangMax, val);
      if (exName.includes("plank")) plankMax = Math.max(plankMax, val);
      if (exName.includes("dumbbell") || exName.includes("isometric")) dumbbellMax = Math.max(dumbbellMax, val);
    });
  }

  // Tailored recommendation lines
  let pushupFeedback = "Beginner status confirmed. Focus strictly on maximizing Regular Push-ups with proper leverage form.";
  if (pushupMax > 8) {
    pushupFeedback = `Excellent pushes detected (Max: ${pushupMax} reps). Diamond Push-ups unlocked! Keep focusing on core tightness.`;
  }
  
  let pullFeedback = `Grip static hold index is ${hangMax || 0} seconds. Push dead hangs until you cross the 45-second threshold to unlock Negative Pull-ups safely.`;
  if (hangMax >= 45) {
    pullFeedback = `Pull threshold shattered (Max: ${hangMax}s dead hang). Focus on 3-second eccentric Negative Pull-ups to build raw vertical lat strength.`;
  }

  let bowlingAdvisor = "Fast bowler overload bypass ACTIVE. Bowling matches place critical rotational stresses on the shoulder labrum and elbow tendons. Do NOT train static dead hangs immediately before matching. Perform calisthenics postweight sessions to secure pristine tendon defense.";

  const fallbackMarkdown = `### [SYSTEM EVALUATION]
Hunter **${name}** is registered at **Level ${lvl} (${rank})**.
Operational training scans are configured.
**Active Attribute Nodes**: Strength ${str} | Agility ${agi} | Resolve ${resVal} | Skill ${skl}.
**Combat Records Analyzed**: ${totalLogsCount} logs registered, including **${prCount} critical PR hits**.

*   **Tendon Integrity Shield**: ${bowlingAdvisor}
*   **Push Progression Vector**: ${pushupFeedback}
*   **Pull Pathway Vector**: ${pullFeedback}
*   **Core Endurance**: Standard planks (Current Max: ${plankMax || 0}s) must target 60-120s constraints to solidify isometric torso alignment.

### [SHADOW MONARCH ORDERS]
*   **Quest Order I - Wrist Leverage Protocol**: Complete 3 sets of 45-degree Dumbbell Isometric holds. Keep the elbow tightly anchored to safe angles.
*   **Quest Order II - Scapular Stability Trials**: Accomplish 3 rounds of dead hangs at the end of your standard training segment. Do not allow shoulders to sag passively.

### [BONUS PASSIVE SKILL UNLOCKED]
**Passive Skill: "The Sling-Arm Catalyst" (Rank E)**
*   *Flavor Text*: Harnessing the whipping kinetics of cricket bowling and combining them with static calisthenics tendon stiffness.
*   *Passive Effect*: Boosts forearm and shoulder joint shear resistance by **+15%** under high explosive acceleration. Reduce recovery cooldown periods on non-match days.`;

  return res.json({ text: fallbackMarkdown });
});

app.post("/api/generate-routine", async (req, res) => {
  const { activeSteps } = req.body;

  const systemPrompt = `You are an expert Calisthenics and Gymnastics Strength Coach. Your sole purpose is to output hyper-realistic, execution-ready calisthenics training scripts. You do not think like a weightlifter; you think in terms of biomechanical leverage, mechanical advantage, joint preparation, and strict time-under-tension.

## CORE CALISTHENICS RULES (NON-NEGOTIABLE)
1. PROGRESSION LOGIC: Progression must never use fictional point systems or arbitrary weight additions. Leverage modifications only.
2. REPS IN RESERVE (RIR): Target RIR 1-2.
3. ABSOLUTE SCANNABILITY: Use bolding, clear block dividers, and uniform structure.

## REAL-TIME TIMERS & STRUCTURE
1. Warm-Up & Joint Preparation Phase (5-10 Mins)
2. Micro-Level Set & Rep Architecture (Tempo e.g. "Tempo 3-1-1-1")
3. Integrated Live Timers:
   - PRE-SET PREPARATION TIMER: 15 Seconds
   - INTER-SET REST TIMER: 90-120 seconds for primary strength, 60 seconds for core/iso.

## OUTPUT TEMPLATE FOR DISPATCH
### [Workout Split Name - e.g., Upper Body Strength & Hypertrophy]
**Total Target Time:** [X] Minutes | **Focus:** Mechanical Overload

---

#### PHASE 1: JOINT PREPARATION & WARM-UP
*   **Wrist Mobility Drills (Forward/Backward Rocks):** 1 set x 15 reps (No rest)
*   **Scapular Pulls / Scapular Push-ups:** 2 sets x 10 reps
    *   \`[Timer: 45 Seconds Rest between warm-up sets]\`

---

#### PHASE 2: WORKING SETS (REAL-TIME TRACK)

(For each active step passed to you, generate the exact progression block following this template format exactly:)
### **Exercise [X]: [Exercise Category] - [Exact Progression Step]**
*   **Target:** 3 Sets x [Appropriate Reps/Hold] (RIR 2) | **Tempo:** [Appropriate Tempo]
*   **Execution Flow:**
    1.  \`[Timer: 15 Seconds - Set 1 Setup]\`
    2.  **Execute Set 1:** [Instruction]
    3.  \`[Timer: 90 Seconds - Total Rest & Recovery]\`
    4.  \`[Timer: 15 Seconds - Set 2 Setup]\`
    5.  **Execute Set 2:** [Instruction]
    6.  \`[Timer: 90 Seconds - Total Rest & Recovery]\`
    7.  \`[Timer: 15 Seconds - Set 3 Setup]\`
    8.  **Execute Set 3:** Final working set.
    9.  \`[Timer: 120 Seconds - Extended Transition Rest]\`

---

#### PHASE 3: MOVEMENT PROGRESSION TRACKER (DEBRIEF)
(Short scannable guide explaining exactly how the user "unlocks" the next progression step based on the exact single-set requirements passed to you.)`;

  const userPrompt = `Generate a training script using the exact template. The user's current objectives are:
${JSON.stringify(activeSteps, null, 2)}`;

  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt + "\\n\\n" + userPrompt,
      config: { temperature: 0.7 }
    });
    if (response && response.text) {
      return res.json({ text: response.text });
    } else {
      throw new Error("No response");
    }
  } catch (err: any) {
    console.error("Gemini failed:", err);
    return res.status(500).json({ error: "Failed to generate routine" });
  }
});

// Vite Middleware Integration
async function main() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SYSTEM] Server running on http://localhost:${PORT}`);
  });
}

main();
