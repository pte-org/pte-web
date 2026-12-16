/** Landing-style copy for the About PTE page layout (headings, short labels, calls to action). */
export const ABOUT_PTE_LANDING_EN = {
  hero: {
    pill: "PTE Academic explained",
    title: "Understand PTE.",
    titleAccent: "See exactly how it is scored.",
    description:
      "Explore the exam structure, the 22 question types and the scoring rules, then try the scoring yourself with the interactive lab.",
    explore: "Explore PTE",
    tryLab: "Try the score lab",
    resultTitle: "Sample score report",
    resultNote: "PTE Academic",
  },
  glance: {
    pill: "PTE overview",
    title: "Get to know PTE at a glance",
    intro: "The core facts about the structure, scoring scale and delivery of the PTE Academic exam.",
    stats: [
      { value: "22", label: "Question types" },
      { value: "10–90", label: "Score range" },
      { value: "~2 hours", label: "Test duration" },
      { value: "4", label: "Skills scored" },
    ],
    conceptsTitle: "4 things to know first",
  },
  types: {
    pill: "22 question types",
    title: "Explore all 22 question types",
    intro: "Grouped by exam part. Integrated types count towards two skills.",
    showDetails: "What the candidate does in each type",
    hideDetails: "Hide descriptions",
  },
  scoring: {
    pill: "Scoring system",
    title: "How does an answer become a score?",
    steps: [
      { title: "Your answer", text: "Spoken or written response, or the options chosen." },
      { title: "Scoring criteria", text: "Traits such as Content, Pronunciation, Fluency — or a count of correct answers." },
      { title: "Item score 0–100", text: "Worked out from the trait points with each question type's formula (by default: points achieved ÷ maximum points × 100), with the Content/Form zero gate." },
      { title: "Skill & Overall", text: "Weighted by question type with the platform's formula; Overall is the average of four skills." },
    ],
    exampleTitle: "Example · Describe Image",
    exampleNote: "Example in Score Guide p. 8 · default formula",
    exampleResult: "Item score",
    rules: "Scoring rule of every question type",
    technical: "The 4 scoring layers and skill weights in detail",
  },
  simulator: {
    pill: "Interactive demo",
    title: "Score simulator",
    text: "Adjust the answers of all 22 question types and watch the skill and Overall scores change right in your browser.",
  },
  compare: {
    pill: "Compare English tests",
    title: "PTE vs IELTS vs TOEFL",
    intro: "How PTE compares with the other widely used English tests.",
    groups: [
      { label: "Purpose", rows: [1, 2] },
      { label: "The test", rows: [3, 4, 6] },
      { label: "Scores & results", rows: [5, 7, 8] },
    ],
  },
  vietnam: {
    pill: "PTE in Vietnam",
    intro: "Cities with authorised PTE test centres — hover a city to see it on the map.",
    cities: ["Ho Chi Minh City", "Hanoi", "Da Nang", "Can Tho"],
    cityNotes: ["Several centres, tests all year", "Several centres, tests all year", "Fewer centres", "Fewer centres"],
    map: { title: "Illustrative map, not to survey scale", sea: "East Sea", hoangSa: "Hoang Sa Is.", truongSa: "Truong Sa Is." },
  },
  background: {
    pill: "History & recognition",
    title: "Where PTE comes from and where it is accepted",
    intro: "The main milestones of PTE and where it is accepted in the major markets.",
  },
  sources: { pill: "References" },
  showMore: "Show",
  showLess: "Hide",
};

export type AboutPteLanding = typeof ABOUT_PTE_LANDING_EN;
