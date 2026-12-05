/* All site copy lives here. Consumer-facing work is listed first on purpose.
   Facts and quotes are taken from the case studies on chrisyang.net. */
const SITE = {
  email: "chris.yang.design@gmail.com",
  headline: [
    { text: "Apps people", indent: 0 },
    { text: "actually come", indent: 34 },
    { text: "back to.", indent: 10 }
  ],
  intro: "Senior product designer. 15+ years turning messy problems into products people understand, trust and use again.",
  notes: [
    "Pearson Prep\nStudy app\niOS / Android / Web",
    "Research > opinions\nPrototype > deck\nPeople > pixels",
    "Learning apps\nBrand system\nPearson",
    "From the first idea\nto the shipped\nproduct",
    "Revenue recovery\nSaaS design\nRevUP",
    "AI is a new\nbuild partner,\nnot a shortcut",
    "Interactive questions\nAssessment design\nMobile + web",
    "Designing for\nlearners, finance teams\nand authors"
  ]
};

const PROJECTS = [
  {
    slug: "pearson-prep",
    title: "Pearson Prep",
    lines: ["Pearson", "Prep"],
    tag: "Study app",
    meta: ["Mobile App + Web", "iOS / Android / Web"],
    cover: "media/prep/apps-hero.avif",
    thumb: "media/prep/apps-hero.avif",
    link: "https://chrisyang.net/apps.html",
    lead: "Learners had plenty to study, but nothing they could trust.",
    body: "Pearson Prep turned a learner's own notes into flashcards. A fake-door page drew 58 sign-ups in three weeks, a working prototype followed in about ten weeks, and learners shaped it from there. Making cards happens on a laptop. Studying happens on a phone, in the five minutes between classes.",
    table: [["Type", "Study app"], ["Platform", "iOS, Android, Web"], ["Client", "Pearson"], ["Role", "Lead UX Designer"], ["Team", "Learning Apps, data science lab, Study Tools"]],
    stats: [["~57K", "users after launch"], ["82%", "of 159 surveyed felt more confident"], ["8,644", "Expert Decks added over five months"]],
    gallery: [
      { title: "Where learners started", text: "Notes, slides, textbooks and web searches, with no way to tell which answer was right.", src: "media/prep/starting-point.webp", alt: "Notes, slides and web searches around the question: what can I trust?", dark: true },
      { title: "What learners said, and what I changed", text: "Three pieces of feedback and the change each one led to. Expert Decks became the most-used feature.", src: "media/prep/learners-lead.webp", alt: "What learners said and what changed", dark: true },
      { title: "The same screen, two phases", text: "On the left, Phase 1 as shipped. On the right, the Phase 2 rebuild: the same job with a quieter header and clearer cards.", pair: [{ src: "media/prep/before-decks.webp", alt: "Phase 1 decks screen" }, { src: "media/prep/after-decks.webp", alt: "Phase 2 decks screen" }], caption: "Phase 1  |  Phase 2" },
      { title: "Make cards on a laptop", text: "The Phase 2 desktop view. Cards get made where notes already live, and studying happens on the phone.", src: "media/prep/desktop-decks.webp", alt: "Rebuilt desktop app" },
      { title: "How the whole app fits together", text: "The site map across exams, Expert Decks, my decks, the store and settings. No need to read every box: it shows the scope.", src: "media/prep/site-map.webp", alt: "App site map", light: true }
    ]
  },
  {
    slug: "learning-apps-brand",
    title: "Learning Apps Brand",
    lines: ["Learning", "Apps Brand"],
    tag: "Branding",
    meta: ["Brand System", "Product family"],
    cover: "media/brand/branding-hero.avif",
    thumb: "media/brand/branding-hero.avif",
    link: "https://chrisyang.net/branding.html",
    lead: "Every app looked like it came from a different company.",
    body: "I proposed a once-for-all branding effort to the product and design directors, with a roadmap and timeline. A full presentation and demo earned the managing director's buy-in. Initial logos were approved in two months, and final specs, assets and product pages took one more. The team used the lineup in demos to upper management and gained traction and funding.",
    table: [["Type", "Branding"], ["Scope", "Learning Apps family"], ["Client", "Pearson"], ["Outcome", "Traction and funding"]],
    stats: [["2 mo", "to approve the initial logos"], ["1 mo", "for final specs and assets"], ["4", "app identities in focus"]],
    gallery: [
      { title: "One family of icons", text: "Every app drawn with the same palette and shapes, so they read as one company.", src: "media/brand/proposaed-design.webp", alt: "Proposed icon family", light: true },
      { title: "Each icon carries one idea", text: "Media Share is built around a play button. Learning Catalytics uses a check mark for answers confirmed by learners and instructors.", pair: [{ src: "media/brand/media-share-handoff.webp", alt: "Media Share logo" }, { src: "media/brand/polar-bear-handoff.avif", alt: "Learning Catalytics logo" }] },
      { title: "Teamwork and adaptive study", text: "Group Work frames people collaborating. Dynamic Study Modules hints at a book.", pair: [{ src: "media/brand/group-work-handoff.webp", alt: "Group Work logo" }, { src: "media/brand/dsm-handoff.webp", alt: "Dynamic Study Modules logo" }] },
      { title: "Live where learners arrive", text: "The new app icons on the My Pearson page.", src: "media/brand/resutls.webp", alt: "New app icons on the My Pearson site", light: true }
    ]
  },
  {
    slug: "question-types",
    title: "Question Types",
    lines: ["Question", "Types"],
    tag: "Assessment",
    meta: ["Assessment Design", "Web + Mobile"],
    cover: "media/assess/assessment-hero.webp",
    thumb: "media/assess/assessment-hero.webp",
    link: "https://chrisyang.net/assessment.html",
    lead: "Quizzes were locked into a rigid format that looked and behaved outdated.",
    body: "Using the Accounting Table as the hard case, I studied how Excel and Google Sheets behave on phones and proposed letting authors set cell dimensions, so scrolling never fights pinch to zoom. Results moved inline with a switch between your answer and the correct one, plus a small blue triangle that invites a closer look.",
    table: [["Type", "Assessment"], ["Platform", "Web and mobile"], ["Client", "Pearson"], ["Focus", "Mobile strategy"]],
    stats: [["40%", "of authors adopted within 3 months"], ["70%", "of question types completed"], ["∞", "mobile principle for later redesigns"]],
    gallery: [
      { title: "The accounting table on the web", text: "Answers are checked inline, and the explanation opens beside the cell it belongs to.", src: "media/assess/web-solution.webp", alt: "Web solution", light: true },
      { title: "The same table on a phone", text: "Only part of the table fits, so cells keep a fixed size and the learner scrolls.", src: "media/assess/mobile-solution.webp", alt: "Mobile solution", light: true },
      { title: "Several tables on one screen", text: "Stacked tables without zoom, so a scroll never turns into an accidental pinch.", src: "media/assess/vertical-stacked-table.webp", alt: "Vertically stacked tables", light: true },
      { title: "How should a wrong answer look?", text: "Four options. The small blue triangle was the least intrusive and still invited a closer look.", src: "media/assess/designoptions.webp", alt: "Options for showing incorrect answers", light: true }
    ]
  },
  {
    slug: "revenue-recovery",
    title: "Revenue Recovery",
    lines: ["Revenue", "Recovery"],
    tag: "SaaS design",
    meta: ["B2B Finance Platform", "RevUP / CaRMA"],
    cover: "media/saas/2-pre-invoice.png",
    thumb: "media/saas/secret-hero3.png",
    link: "https://chrisyang.net/saas-design.html",
    lead: "Finance teams were hunting for missing money by hand.",
    body: "I embedded with finance users and found the real problem: nothing in the system knew what was missing. We shipped a rolling 13-month invoice view, automatic catch-up for late data, aligned calculation and invoice tabs, and seven years of history. Better quickly, not perfect later.",
    table: [["Type", "SaaS design"], ["Client", "Sodexo, via iTradeNetwork"], ["Role", "Senior Product Designer"], ["Team", "30+ across PM, Engineering, QA"]],
    stats: [["$4.5M", "of manual revenue reclaimed"], ["~202", "hours returned each year"], ["85%", "faster per invoice"]],
    gallery: [
      { title: "The old experience", text: "My review of the legacy screens found 20 issues, 10 of them critical. This maps where they were.", src: "media/saas/problem-heuristic-review.png", alt: "Heuristic review of the old screens", light: true },
      { title: "The invoice flow, end to end", text: "From contract and program through invoice and payment, down to one decision on a discrepancy: release or stop.", src: "media/saas/focus-flow-user.png", alt: "Invoice module flow", light: true },
      { title: "One place to calculate", text: "VDA calculation and invoice share a layout, a data model and the same words.", src: "media/saas/1-vda-calculation.png", alt: "VDA calculation screen", light: true },
      { title: "Proof behind every number", text: "Point-of-sale records with a status on each line, so a total can be traced back.", src: "media/saas/3-point-of-sale.png", alt: "Point of sale screen", light: true }
    ]
  },
  {
    slug: "report-to-copilot",
    title: "Report → Co-Pilot",
    lines: ["Report to", "Co-Pilot"],
    tag: "AI design",
    meta: ["AI Exploration", "B2B SaaS"],
    cover: "media/ai/hero-demo-v5.mp4",
    poster: "media/ai/hero-demo-poster-v5.jpg",
    thumb: "media/ai/ai-experiment-thumb-v2.png",
    link: "https://chrisyang.net/ai-experiment.html",
    proto: "https://chrisyang.net/prototype/pos-ai/",
    lead: "The client asked for a report. They needed to know what was wrong.",
    body: "I built both pitches into one clickable prototype with the same data. The AI version surfaces critical distributors before anyone opens the table, answers a plain question, states the threshold and jumps to the evidence. It is scoped to four jobs, and a person still makes the call. Validated with the client, prototype in progress.",
    table: [["Type", "AI design"], ["Platform", "RevUP"], ["Role", "Senior Product Designer"], ["Status", "Validated, in progress"]],
    stats: [["4", "jobs for the AI, nothing more"], ["2", "flows in one prototype"], ["1", "human still decides"]],
    gallery: [
      { title: "Same data, two pitches", text: "On the left, a plain report where rows look alike. On the right, a flagged distributor opens with notes and context.", pair: [{ src: "media/ai/flow-initial-plain-report-v2.png", alt: "Plain report pitch" }, { src: "media/ai/flow-ai-evidence-panel-v2.png", alt: "AI pitch with evidence panel" }], caption: "Report  |  Co-pilot" },
      { title: "It tells you first", text: "On the left, an alert names the critical distributors on load. On the right, a closer view of the evidence for one of them.", pair: [{ src: "media/ai/flow-ai-proactive-alert-v2.png", alt: "Proactive alert" }, { src: "media/ai/ai-experiment-thumb-v2.png", alt: "Flagged row detail" }] }
    ]
  },
  {
    slug: "bronte-navigation",
    title: "Bronte Navigation",
    lines: ["Bronte", "Navigation"],
    tag: "Platform design",
    meta: ["Platform Design", "Content authoring"],
    cover: "media/platform/desktop-dark-theme.webp",
    thumb: "media/platform/desktop.webp",
    link: "https://chrisyang.net/platform.html",
    lead: "Years of patches had buried the essentials.",
    body: "An audit showed too many clicks to reach a course and no clear sense of which workspace you were in. A workshop aligned business, user and design needs on efficiency. I tested two versions with producers and academic designers, then removed what confused them and added Recent, Favorites and Shared with me.",
    table: [["Type", "Platform design"], ["Product", "Bronte authoring platform"], ["Client", "Pearson"], ["Role", "Lead UX Designer"]],
    stats: [["92%", "found a course quickly"], ["30%", "faster to open courses"], ["14/15", "positive on Recent and Favorites"]],
    gallery: [
      { title: "Finding the one priority", text: "Business, user and design needs overlapped on one thing: production efficiency.", src: "media/platform/design-principle.webp", alt: "Business, user and design overlap", light: true },
      { title: "Two versions, tested", text: "Version 1 starts from a workspace dropdown. Version 2 shows every workspace. Testers preferred Version 2.", src: "media/platform/ab-testing.webp", alt: "Two navigation versions", light: true },
      { title: "The final sidebar", text: "Recent, Favorites and Shared with me sit on top, with a specification of each state for developers.", src: "media/platform/final-design.webp", alt: "Final design and specification", light: true },
      { title: "In the product", text: "The sidebar in place on desktop, beside the content that authors work on.", src: "media/platform/desktop.webp", alt: "Desktop layout", light: true }
    ]
  }
];

const ABOUT = [
  {
    label: "Intro",
    lines: [["Research first.", 28], ["Then I simplify", 6], ["until people", 20], ["stop guessing.", 0]],
    body: "Chris Yang, senior product designer. I lead design end to end, from the first interview to developer-ready handoff, for study apps, content tools and data-heavy business products."
  },
  {
    label: "Method",
    lines: [["Two worlds,", 0], ["one method.", 22]],
    table: [["Consumer", "Study apps, learning, brand"], ["Business", "Finance and content platforms"], ["Method", "Research, prototype, measure"]],
    body: "Consumer work taught me that nobody comes back out of obligation. Business work taught me that trust is earned one label at a time. I bring both: test early, watch real people, and keep only what helps them."
  },
  {
    label: "AI",
    lines: [["AI is a", 12], ["build partner,", 0], ["not a shortcut.", 18]],
    table: [["Rebuild", "Pearson Prep, about two weeks"], ["Partner", "Claude"], ["My job", "Direction and every design call"]],
    body: "I rebuilt Pearson Prep as a working app on phone and desktop, and took an AI triage idea from a client request to a clickable prototype. AI shortens the distance between a design decision and something you can actually tap."
  },
  {
    label: "Experience",
    lines: [["Where I've", 0], ["done it.", 30]],
    list: [
      ["Senior Product Designer", "iTradeNetwork"],
      ["Lead UX Designer", "Pearson, Higher Education"],
      ["Lead UX Designer", "Pearson English Business Solutions"],
      ["UX Designer", "GlobalEnglish Corporation"],
      ["Senior Designer", "Whittman-Hart"],
      ["BFA, Graphic Design", "San José State University"],
      ["BS, Communication Design", "University of California, Davis"]
    ]
  },
  {
    label: "Next",
    lines: [["Let's make", 8], ["something people", 0], ["come back to.", 24]],
    cta: true
  }
];
