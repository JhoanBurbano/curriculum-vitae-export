import type { BlogPost } from "@/types/blog";

export const compose111ComposeFirst: BlogPost = {
  slug: "compose-1-11-compose-first",
  title: "Jetpack Compose 1.11: Grid, FlexBox and the testing change that will break your suite",
  summary:
    "The April release brings APIs people have been asking for for years. But the detail that costs real work is that the v2 testing framework is now the default.",
  date: "2026-07-02",
  topics: ["android", "mobile"],
  takeaway:
    "Before moving to 1.11, assume your tests will fail for a new reason: the dispatcher changed. It's not your code, it's the default, and the fix is advancing the virtual clock.",
  body: [
    {
      kind: "p",
      text: "The April 2026 Jetpack Compose release ships version 1.11 of the core modules, alongside a strategic announcement: **Google declared Android UI development Compose-first**, and the Views toolkit goes into maintenance mode. Compose turned five and stops being the modern alternative to become the default path.",
    },
    { kind: "h2", text: "The APIs that landed" },
    {
      kind: "ul",
      items: [
        "**Grid** and **FlexBox**: layouts that until now meant a hand-written `Layout` or third-party libraries.",
        "**MediaQuery**: declarative adaptivity, instead of reading configuration and branching by hand.",
        "**Styles**: a way to group reusable visual decisions — the missing link for connecting Compose to a design system without wrapping everything in your own composables.",
        "First-class **trackpad event support**, relevant if you care about tablets, foldables and ChromeOS.",
        "**Shared element debugging tools**, which were the blind spot of shared transitions.",
      ],
    },
    {
      kind: "p",
      text: "Of all of them, the one with the most medium-term impact is **Styles**. If you maintain a design system, it's the difference between reimplementing every component and expressing your tokens once.",
    },
    { kind: "h2", text: "The testing change, which is the one that hurts" },
    {
      kind: "callout",
      tone: "warning",
      title: "The v2 test APIs are the default and v1 is deprecated",
      text: "v1 used UnconfinedTestDispatcher, which ran coroutines immediately. v2 uses StandardTestDispatcher: when you launch a coroutine in a test, it's now queued and doesn't run until you advance the virtual clock.",
    },
    {
      kind: "p",
      text: "In plain terms: tests that used to pass will fail without you touching the code under test. And they'll fail in the most confusing way possible — the state you expected simply didn't change, because the coroutine that changed it never ran. It's not flakiness, it's a change in semantics.",
    },
    {
      kind: "code",
      lang: "kotlin",
      code: `// With v1 this passed: the coroutine ran as soon as it was launched.
// With v2 it gets queued and you have to advance the virtual clock.
@Test
fun cargaElListado() = runTest {
    viewModel.cargar()          // launches a coroutine, no longer runs on its own
    advanceUntilIdle()          // <- the step that is now mandatory
    assertEquals(3, viewModel.items.size)
}`,
    },
    {
      kind: "p",
      text: "It's a change for the better: `StandardTestDispatcher` reflects how a coroutine actually behaves in the app, and tests that passed by accident stop doing so. But it's work, and it's worth budgeting as its own task instead of discovering it with a red CI.",
    },
    { kind: "h2", text: "Kotlin 2.2 and recompositions" },
    {
      kind: "p",
      text: "Stability inference improved with Kotlin 2.2, which means fewer unnecessary recompositions without annotating `@Stable` by hand. Reductions of 15 to 20% in recompositions have been reported on screens with long lists after the upgrade.",
    },
    {
      kind: "p",
      text: "That number strikes me as the best reason to upgrade, and also the reason to measure instead of believing: if you have a slow screen with lists, measure recompositions before and after in your app. A percentage from a blog is not your benchmark.",
    },
    { kind: "h2", text: "What \"Compose-first\" means for a stack decision" },
    {
      kind: "p",
      text: "If you're choosing between Views and Compose for something new, Google already made that decision. And if you maintain an app with Views screens, this isn't an order to migrate everything — it's input for prioritizing: debt in Views won't get new features anymore, only maintenance.",
    },
  ],
  sources: [
    {
      label: "Android Developers Blog — What's new in the Jetpack Compose April '26 release",
      url: "https://developer.android.com/blog/posts/whats-new-in-the-jetpack-compose-april-26-release",
    },
    {
      label: "Android Developers Blog — Android UI Development is Compose First",
      url: "https://android-developers.googleblog.com/2026/05/android-ui-development-is-compose-first.html",
    },
    {
      label: "Android Developers Blog — Celebrating 5 years of Jetpack Compose",
      url: "https://android-developers.googleblog.com/2026/07/five-years-of-jetpack-compose.html",
    },
  ],
};
