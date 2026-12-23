import type { BlogPost } from "@/types/blog";

export const ios27AppIntents: BlogPost = {
  slug: "ios-27-app-intents",
  title: "iOS 27: App Intents is no longer optional and SiriKit is deprecated",
  summary:
    "The WWDC 2026 announcement with the biggest consequences isn't a visible feature: it's that Siri integration now has to go through App Intents.",
  date: "2026-07-14",
  topics: ["ios", "mobile", "producto"],
  takeaway:
    "If your app has any Siri integration built on SiriKit, it now has an expiration date. Put it on this quarter's roadmap, not next quarter's.",
  body: [
    {
      kind: "p",
      text: "WWDC 2026 delivered the expected headlines — more Apple Intelligence, a refreshed SwiftUI and Xcode — but the change that forces a roadmap shift is drier: **App Intents becomes mandatory for Siri integration, and SiriKit is deprecated**.",
    },
    {
      kind: "callout",
      tone: "warning",
      title: "Deprecated doesn't mean \"broken\", it means \"you have a deadline\"",
      text: "A deprecated API keeps working for one or two more versions. That's exactly the margin that makes these migrations get postponed until they become urgent. If your app depends on SiriKit, the cost of migrating doesn't go down by waiting.",
    },
    { kind: "h2", text: "Why App Intents changes the design, not just the code" },
    {
      kind: "p",
      text: "SiriKit started from domains predefined by Apple: you ordered food, booked a ride, sent a message. If your product didn't fit a domain, there was no integration. App Intents flips that: you declare your app's actions and the system exposes them wherever it makes sense — Siri, Shortcuts, Spotlight, widgets.",
    },
    {
      kind: "p",
      text: "The product consequence is that **modeling your intents is modeling your product**. The question stops being technical (\"how do I hook up Siri\") and becomes a design question: what are the 5 to 10 actions a user would want to invoke without opening the app. That list is a product decision, and it's worth making before writing the first intent.",
    },
    { kind: "h2", text: "The rest of the developer package" },
    {
      kind: "ul",
      items: [
        "**Xcode 27 with on-device AI capabilities**, aimed at code generation and local workflow.",
        "**Swift refines the concurrency model**: stricter data isolation guarantees with fewer annotations, which is the long-standing complaint about strict concurrency.",
        "**More ergonomic macros** for compile-time code generation, and **Swift Package Manager** with better multiplatform distribution.",
        "**Swift Testing and C++ interoperability** keep maturing.",
        "**Apple Intelligence** expands Writing Tools and adds image generation with a private cloud model, which you can integrate from your app.",
      ],
    },
    { kind: "h2", text: "What I'd do before September" },
    {
      kind: "ol",
      items: [
        "Audit whether there's SiriKit in the project. In apps that have been around for years, it's common to find an integration nobody remembers building.",
        "Write the list of the product's invocable actions, using product criteria, not API criteria.",
        "Migrate the most-used action first, not the easiest: it's the one that teaches you the real edges of the model.",
        "If you're going to touch concurrency because of the Swift upgrade, do it in a separate commit. Mixing an intents migration with data isolation changes guarantees a diff nobody can review.",
      ],
    },
    {
      kind: "callout",
      tone: "note",
      title: "Check against Apple's documentation before estimating",
      text: "This summary comes from press coverage of WWDC 2026, not from the official release notes. It's enough to decide this needs a look; to estimate the work, cross-check with Apple's documentation and the Xcode 27 notes.",
    },
  ],
  sources: [
    { label: "iOS 27 — Wikipedia", url: "https://en.wikipedia.org/wiki/IOS_27" },
    {
      label: "AppleInsider — iOS 27, macOS 27, Siri: what to expect at WWDC 2026",
      url: "https://appleinsider.com/articles/26/06/05/ios-27-macos-27-siri-what-to-expect-to-launch-at-wwdc-2026",
    },
    {
      label: "TechRadar — 21 new features in iOS 27 Apple didn't mention in the keynote",
      url: "https://www.techradar.com/phones/ios/here-are-21-new-features-in-ios-27-that-apple-didnt-have-time-to-mention-during-its-wwdc-2026-keynote",
    },
  ],
};
