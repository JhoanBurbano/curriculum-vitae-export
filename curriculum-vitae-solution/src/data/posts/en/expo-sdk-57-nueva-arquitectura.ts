import type { BlogPost } from "@/types/blog";

export const expoSdk57NuevaArquitectura: BlogPost = {
  slug: "expo-sdk-57-nueva-arquitectura",
  title: "Expo SDK 57 and the end of the Old Architecture: what to check if you have an app in production",
  summary:
    "The New Architecture stopped being optional in SDK 55. If you're coming from further back, the migration isn't a flag: it's a review of dependencies, builds and tests.",
  date: "2026-07-28",
  topics: ["mobile", "producto"],
  cta: {
    serviceId: "mobile-product",
    title: "Is your app still on SDK 54 or earlier?",
    body: "I review your native dependencies, builds and tests, and leave you a migration plan to the New Architecture: what has to be replaced and in what order.",
  },
  takeaway:
    "If your app is still on SDK 54 or earlier, the real work isn't bumping the version: it's auditing which native libraries still assume the Bridge. Start there, not with the upgrade.",
  body: [
    {
      kind: "p",
      text: "Expo SDK 57 shipped with React Native 0.86, following SDK 56 — released on May 21, 2026 — which brought React Native 0.85 and React 19.2. What matters for anyone maintaining an app with users isn't the feature list: it's that **since SDK 55 the New Architecture is always on and can't be turned off**.",
    },
    {
      kind: "callout",
      tone: "warning",
      title: "There's no escape hatch",
      text: "On SDK 54 and earlier you could turn off the New Architecture when something broke. Since SDK 55 that option doesn't exist: if a native dependency isn't migrated, you can't postpone the problem with a flag — you fix it or replace the dependency.",
    },
    { kind: "h2", text: "What actually changed under the hood" },
    {
      kind: "p",
      text: "The New Architecture replaces three pieces of the runtime, and each one has its own breakage surface:",
    },
    {
      kind: "table",
      head: ["Legacy piece", "Replacement", "What breaks"],
      rows: [
        ["Async Bridge", "JSI (JavaScript Interface)", "Modules that assumed JSON serialization between JS and native"],
        ["Old renderer", "Fabric", "Layout measurement and direct view manipulation"],
        ["Native Modules", "TurboModules", "Native libraries without a typed spec"],
      ],
    },
    { kind: "h2", text: "The change that breaks builds without warning" },
    {
      kind: "p",
      text: "Of everything SDK 56 brought, the one I've seen bite most is that **`expo prebuild` now cleans and regenerates the native `android` and `ios` directories by default**. If you had hand edits in those folders — a tweaked Gradle file, an entitlement added by hand, a patched Podfile — they disappear on the next prebuild.",
    },
    {
      kind: "p",
      text: "The fix isn't to stop running prebuild: it's to move every edit into a config plugin, which is where it should have been all along. It's worth doing before bumping the SDK, while the current build is green, so you're not debugging two things at once.",
    },
    { kind: "h2", text: "What's worth it for what you gain" },
    {
      kind: "ul",
      items: [
        "**Production-ready Expo UI**, which cuts down the number of system components you have to reimplement.",
        "**Faster native builds** and **Hermes bytecode diffing on by default**, which reduces update size.",
        "**Improved Calendar, Contacts and MediaLibrary APIs** — if your app uses any of them, check the changelog before assuming the signature is the same.",
        "React Native 0.85's **new animation system**, available to every Expo-managed app.",
      ],
    },
    { kind: "h2", text: "The order I'd follow" },
    {
      kind: "ol",
      items: [
        "Inventory your native dependencies and check which ones declare New Architecture support. That list is the real migration plan.",
        "Move every hand-made native edit into config plugins, while the current SDK is still green.",
        "Bump one SDK at a time and build at every step. Jumping from 54 to 57 mixes three sets of breaking changes into a single diff you can't bisect.",
        "Run the app on a physical device, not just the simulator: Fabric failures show up in layout measurement and real gestures.",
        "Only then touch new features.",
      ],
    },
    {
      kind: "quote",
      text: "Upgrading the SDK isn't an infrastructure task you do \"when there's time\". Every version you fall behind turns a one-week upgrade into a one-month project.",
    },
  ],
  sources: [
    { label: "Expo changelog — SDK 57", url: "https://expo.dev/changelog/sdk-57" },
    { label: "Expo SDK 56", url: "https://expo.dev/sdk/56" },
    { label: "React Native's New Architecture — Expo Documentation", url: "https://docs.expo.dev/guides/new-architecture/" },
  ],
};
