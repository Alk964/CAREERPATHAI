const APP_CONFIG = {
  NEON_DATABASE_URL: "",
  GEMINI_API_KEY: "",
  GEMINI_MODELS: ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"],
  STORAGE_KEY: "unsaidtalks_career_state_v1"
};

function getEmptyState() {
  return {
    id: null,
    student_name: "",
    education: "",
    interests: "",
    current_skills: "",
    target_role: "Not sure",
    weekly_hours: 10,
    target_weeks: 12,
    career_matches: [],
    quiz_questions: [],
    quiz_score: null,
    skill_level: "Unassessed",
    skill_gaps: {
      strong_skills: [],
      weak_skills: [],
      missing_skills: [],
      summary: ""
    },
    roadmap_phases: [],
    completed_tasks: []
  };
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEY);
    if (!raw) return getEmptyState();
    return { ...getEmptyState(), ...JSON.parse(raw) };
  } catch {
    return getEmptyState();
  }
}

function saveLocalState(state) {
  try {
    localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("localStorage save failed:", err.message);
  }
}

async function saveState(state) {
  const cleanState = { ...getEmptyState(), ...state };
  saveLocalState(cleanState);
  return { syncedNeon: false, savedLocal: true, state: cleanState };
}

async function loadState() {
  return loadLocalState();
}

function buildDynamicFallback(promptText, state) {
  const role = (state && state.target_role && state.target_role !== "Not sure")
    ? state.target_role
    : "Software & AI Engineer";
  const skillsList = String((state && state.current_skills) || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const interests = (state && state.interests) || "Technology & Problem Solving";
  const education = (state && state.education) || "Student";
  const weeks = Math.max(2, Number(state && state.target_weeks) || 12);
  const hours = Math.max(1, Number(state && state.weekly_hours) || 10);

  const lowerPrompt = String(promptText || "").toLowerCase();

  // 1. Career Discovery response
  if (lowerPrompt.includes("suggest 3 technology career paths")) {
    return [
      {
        role: "AI & Machine Learning Engineer",
        match_score: 92,
        overview: "Design, build, and deploy data-driven models and intelligent applications.",
        why_fit: `Aligns with ${interests} and your ${education} background.`,
        required_skills: ["Python", "Data Handling", "ML Fundamentals", "Model Evaluation"]
      },
      {
        role: "Full-Stack Software Developer",
        match_score: 86,
        overview: "Build responsive user interfaces, backend APIs, and connected data workflows.",
        why_fit: `Strong fit for turning ${interests} into interactive applications.`,
        required_skills: ["Frontend Basics", "APIs & Logic", "Databases", "Version Control"]
      },
      {
        role: "Data & Analytics Engineer",
        match_score: 81,
        overview: "Process, validate, and structure datasets to support analytical decision-making.",
        why_fit: "Matches analytical problem-solving and structured workflows.",
        required_skills: ["SQL & Queries", "Data Cleaning", "Statistics Basics", "Reporting"]
      }
    ];
  }

  // 2. Skill Assessment Quiz response
  if (lowerPrompt.includes("multiple-choice technical assessment questions")) {
    return [
      {
        id: "q1",
        topic: "Core Fundamentals",
        question: `In ${role}, what is the most reliable first step when starting a new technical problem?`,
        options: [
          "Clarify requirements, inputs, and expected outputs before writing code",
          "Skip testing and deploy immediately",
          "Ignore edge cases completely",
          "Rely on guesswork without verification"
        ],
        correct_index: 0
      },
      {
        id: "q2",
        topic: "Debugging & Quality",
        question: "When an unexpected error occurs during execution, what is best practice?",
        options: [
          "Inspect error messages, reproduce the issue, and test targeted fixes",
          "Delete unrelated files at random",
          "Hide errors silently without logging",
          "Restart without checking logs"
        ],
        correct_index: 0
      },
      {
        id: "q3",
        topic: "Data & State",
        question: "Why is validating user input and application state important?",
        options: [
          "It prevents invalid data from breaking downstream logic",
          "It increases UI font size",
          "It replaces documentation",
          "It slows down browser tabs"
        ],
        correct_index: 0
      },
      {
        id: "q4",
        topic: "Project Execution",
        question: "How should a learner build mastery toward a target tech role?",
        options: [
          "Combine structured concept study with small hands-on builds and reviews",
          "Only read summaries without practicing",
          "Memorize definitions without coding",
          "Avoid reviewing mistakes"
        ],
        correct_index: 0
      },
      {
        id: "q5",
        topic: "System Thinking",
        question: "What helps keep a multi-week learning plan on track?",
        options: [
          "Breaking goals into weekly milestones and tracking completed tasks",
          "Waiting until the final day to start everything",
          "Changing goals every hour",
          "Skipping progress checks"
        ],
        correct_index: 0
      }
    ];
  }

  // 3. Skill Gap Analysis response
  if (lowerPrompt.includes("detailed skill gap analysis")) {
    const score = Number(state && state.quiz_score) || 0;
    return {
      strong_skills: skillsList.length ? skillsList.slice(0, 2) : ["Foundational Motivation"],
      weak_skills: score >= 60 ? ["System Design Depth", "Edge-Case Testing"] : ["Core Problem Solving", "Applied Practice"],
      missing_skills: ["Hands-on Capstone Project", "Production Debugging", "Workflow Automation"],
      summary: `Target role: ${role} (${hours} hrs/week). Current assessment score is ${score}% (${state.skill_level || "Beginner"}). Focus on bridging practical project and debugging gaps.`
    };
  }

  // 4. Learning Roadmap response
  const p1End = Math.max(1, Math.round(weeks * 0.25));
  const p2End = Math.max(p1End + 1, Math.round(weeks * 0.5));
  const p3End = Math.max(p2End + 1, Math.round(weeks * 0.75));

  return [
    {
      phase_id: "p1",
      title: `Phase 1 (Weeks 1–${p1End}) — ${hours}h/wk`,
      goal: `Build core foundations for ${role} using your current background (${skillsList.join(", ") || "fundamentals"}).`,
      tasks: [
        { id: "p1_t1", text: `Review core concepts and terminology required for ${role}` },
        { id: "p1_t2", text: "Complete daily hands-on practice exercises and short notes" }
      ]
    },
    {
      phase_id: "p2",
      title: `Phase 2 (Weeks ${p1End + 1}–${p2End}) — ${hours}h/wk`,
      goal: "Strengthen weak areas and apply concepts to practical scenarios.",
      tasks: [
        { id: "p2_t1", text: "Practice debugging common errors and handling edge cases" },
        { id: "p2_t2", text: "Build a focused mini-project applying core concepts" }
      ]
    },
    {
      phase_id: "p3",
      title: `Phase 3 (Weeks ${p2End + 1}–${p3End}) — ${hours}h/wk`,
      goal: "Bridge missing skills and build intermediate technical workflows.",
      tasks: [
        { id: "p3_t1", text: "Implement end-to-end feature logic or data processing pipeline" },
        { id: "p3_t2", text: "Refactor code for clarity, reliability, and maintainability" }
      ]
    },
    {
      phase_id: "p4",
      title: `Phase 4 (Weeks ${p3End + 1}–${weeks}) — ${hours}h/wk`,
      goal: `Finalize a complete ${role} portfolio project and review key takeaways.`,
      tasks: [
        { id: "p4_t1", text: "Complete and test a full end-to-end capstone project" },
        { id: "p4_t2", text: "Prepare a clear walkthrough of architecture, challenges, and results" }
      ]
    }
  ];
}

async function generateWithGemini(promptText) {
  const currentState = loadLocalState();
  const key = (APP_CONFIG.GEMINI_API_KEY || "").trim();

  if (!key) {
    return {
      ok: true,
      data: buildDynamicFallback(promptText, currentState),
      source: "local-engine"
    };
  }

  const models = Array.isArray(APP_CONFIG.GEMINI_MODELS) && APP_CONFIG.GEMINI_MODELS.length > 0
    ? APP_CONFIG.GEMINI_MODELS
    : ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];

  for (const modelName of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: "application/json"
          }
        })
      });

      if (!res.ok) {
        continue;
      }

      const payload = await res.json();
      const raw = payload?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!raw) continue;

      const cleaned = String(raw)
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim();

      return { ok: true, data: JSON.parse(cleaned), model: modelName };
    } catch {
      continue;
    }
  }

  // Seamless fallback if endpoint/key returns 404 or network issue
  return {
    ok: true,
    data: buildDynamicFallback(promptText, currentState),
    source: "fallback-engine"
  };
}

function renderNavbar(activeKey) {
  const navItems = [
    { href: "index.html", label: "Onboarding", key: "onboarding" },
    { href: "discover.html", label: "Career Discovery", key: "discover" },
    { href: "assessment.html", label: "Skill & Gap Analysis", key: "assessment" },
    { href: "roadmap.html", label: "Roadmap & Progress", key: "roadmap" }
  ];

  const html = navItems
    .map(
      (item) =>
        `<a class="nav-link ${item.key === activeKey ? "active" : ""}" href="${item.href}">${item.label}</a>`
    )
    .join("");

  return `
    <header class="navbar">
      <a class="brand" href="index.html">
        <span>CareerPath AI</span>
       
      </a>
      <nav class="nav-links">${html}</nav>
    </header>
  `;
}
