import type { BlogPost } from "@/types/blog";

export const agenticEnProduccion: BlogPost = {
  slug: "agentic-en-produccion",
  title: "What changes when an agent moves from demo to production",
  summary:
    "You can build an agentic demo in an afternoon. The hard part is the 5% of cases where the agent gets it wrong with real money, data or users.",
  date: "2026-08-04",
  topics: ["agentic", "producto"],
  featured: true,
  cta: {
    serviceId: "ai-product-engineering",
    title: "Does your AI demo need to reach production?",
    body: "I help you decide what the agent decides and what a person decides, and build the failure paths before the happy path. Tell me what you have today.",
  },
  takeaway:
    "If you can't answer \"what happens when the agent gets it wrong\" with a mechanism instead of an intention, you don't have a product yet: you have a lucky demo.",
  body: [
    {
      kind: "p",
      text: "I've been building [multi-agent systems](/projects/multi-agent-product-system) with defined roles, rules and execution flows since 2023, and I've [integrated payments into apps with real transactions](/projects/cheaf-marketplace-mobile). The gap between those two things is the one almost nobody measures: an agent that's right 95% of the time is a spectacular demo and an unacceptable product if the remaining 5% touches money.",
    },
    { kind: "h2", text: "The demo lies by design" },
    {
      kind: "p",
      text: "A demo runs once, with the input you picked, while you watch the screen. Production is the opposite on all four dimensions: inputs you didn't anticipate, thousands of runs, nobody watching, and consequences that stick. None of those four gets fixed with a better prompt.",
    },
    {
      kind: "table",
      head: ["Dimension", "In the demo", "In production"],
      rows: [
        ["Input", "The one you picked", "Whatever the user types at 2am"],
        ["Volume", "One run", "Thousands, with a cost per token"],
        ["Supervision", "You, watching", "Nobody, until someone complains"],
        ["Error", "You rerun it", "A bad record, a wrong charge"],
      ],
    },
    { kind: "h2", text: "Explicit roles, rules and flows" },
    {
      kind: "p",
      text: "The pattern that has worked for me isn't \"one smart agent\", it's **several dumb agents with clear contracts**. Each one has a narrow role, rules it can't break, and a flow where its output is the verifiable input of the next one. When something fails, you know which link failed, because each link has a single responsibility.",
    },
    {
      kind: "code",
      lang: "ts",
      code: `// The contract matters more than the prompt: it defines what the agent can touch,
// what it must return, and what the system does when it doesn't comply.
type AgentContract<Input, Output> = {
  role: string;                      // a single responsibility
  tools: ReadonlyArray<ToolName>;    // minimal surface, not "all of them"
  validate: (raw: unknown) => Output; // the schema is the guard, not faith
  onInvalid: "retry" | "escalate" | "fail";
  budget: { maxTokens: number; maxRetries: number };
};`,
    },
    {
      kind: "p",
      text: "That `validate` is the piece that separates a system from a toy. If the model's output goes into your database without passing through a schema, you don't have an agent: you have data injection with extra steps.",
    },
    { kind: "h2", text: "Context engineering is half the work" },
    {
      kind: "p",
      text: "People talk about prompt engineering and ignore what actually moves the needle: what information the agent sees, in what order and how recent it is. Most of the errors I've debugged weren't reasoning errors, they were context errors — the agent made a sound decision with incomplete, stale or contradictory information.",
    },
    {
      kind: "ul",
      items: [
        "Minimum sufficient context: every irrelevant token is noise competing with the instruction.",
        "Explicit recency: if the data has a date, give it the date. An agent doesn't know your price changed yesterday.",
        "Single source: two versions of the same data in the context is a guaranteed bug, not a risk.",
        "State outside the prompt: whatever must persist goes into a database, not the context window.",
      ],
    },
    { kind: "h2", text: "Evals, or there's no product" },
    {
      kind: "p",
      text: "Without automated evaluation you can't change anything: every prompt tweak is a bet and every new model is a blind migration. You don't need a framework: you need a set of cases with expected outputs that runs in CI and fails the build when quality drops.",
    },
    {
      kind: "callout",
      tone: "note",
      title: "Start with the cases that already failed",
      text: "The best eval set isn't designed, it's harvested. Every time the agent gets it wrong in production, that case goes into the set. In three weeks you have a suite that reflects your real failures, not the ones you imagined.",
    },
    { kind: "h2", text: "Cost and latency are requirements, not metrics" },
    {
      kind: "p",
      text: "An agent that solves the case in 40 seconds and 12 model calls can be correct and still unviable. Treat them as product requirements from the design stage: a token budget per operation, a latency ceiling, and a degraded path for when the budget runs out. The degraded path is often the most valuable part of the system.",
    },
    { kind: "h2", text: "Where to put the human" },
    {
      kind: "p",
      text: "\"Human in the loop\" without criteria is a confirmation checkbox nobody reads. The useful question is narrower: **which actions are irreversible**. That's where the human goes, and only there. Anything reversible that requires approval is friction dressed up as safety.",
    },
    {
      kind: "ol",
      items: [
        "Reversible and low impact: the agent acts and logs it.",
        "Reversible and high impact: the agent acts and notifies, with a real undo.",
        "Irreversible: the agent proposes, the human confirms. No exceptions.",
      ],
    },
    { kind: "h2", text: "The checklist I use before calling it ready" },
    {
      kind: "ul",
      items: [
        "Each agent has a role, an output schema and a budget.",
        "There's an eval set running in CI with cases harvested from real failures.",
        "There's a cost and latency ceiling per operation, with a degraded path.",
        "Irreversible actions go through human confirmation.",
        "Every run leaves a trace: input, context, output, tools used, cost.",
        "I know what the system does when the model provider goes down.",
      ],
    },
    {
      kind: "p",
      text: "That last point is the one I've seen ignored most often. A product whose only path runs through a third-party API inherits its availability. If that's acceptable, write it down and decide; if it isn't, you need a plan B before launch, not after the first outage.",
    },
  ],
};
