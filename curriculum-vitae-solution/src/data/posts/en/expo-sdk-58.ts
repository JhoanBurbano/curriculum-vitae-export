import type { BlogPost } from "@/types/blog";

export const expoSdk58: BlogPost = {
  "slug": "expo-sdk-58",
  "title": "Expo SDK 58: React Native 0.88, iOS 27 and a stable Expo Router",
  "summary": "Expo SDK 58 jumps from React Native 0.86 to 0.88, is built for iOS 27 and takes Expo Router's loaders, SSR and middleware out of experimental.",
  "date": "2026-12-27",
  "topics": [
    "mobile",
    "ios",
    "android"
  ],
  "cta": {
    "serviceId": "mobile-product",
    "title": "Has your Expo app fallen behind?",
    "body": "I run the upgrade with tests on iOS and Android, without slowing your releases. Tell me which SDK you're on."
  },
  "takeaway": "If your app is on SDK 57, plan the jump this quarter: it's two React Native versions at once. Do it on a separate branch with tests on real devices.",
  "body": [
    {
      "kind": "p",
      "text": "Expo published **SDK 58 on October 15, 2026**. Two facts set the size of the change: it's **built for iOS 27** and it **moves React Native from 0.86 to 0.88**, so it also brings everything from 0.87."
    },
    {
      "kind": "h2",
      "text": "What becomes stable in Expo Router"
    },
    {
      "kind": "ul",
      "items": [
        "**Data loaders, server-side rendering and middleware** no longer need experimental flags.",
        "**Native tabs, toolbars** and the standard navigation integration are stable too.",
        "On web, if you don't set `web.output`, the project now uses server output, which **renders HTML on each request**. If you expected a static site, declare it."
      ]
    },
    {
      "kind": "callout",
      "tone": "warning",
      "title": "Skipping two React Native versions",
      "text": "Going from 0.86 to 0.88 bundles two versions' worth of changes. Read each upgrade guide before estimating, especially if you maintain your own native libraries."
    },
    {
      "kind": "h2",
      "text": "How I'd do it"
    },
    {
      "kind": "ol",
      "items": [
        "A separate branch and `npx expo install --fix` to align dependencies.",
        "Check third-party native libraries: they're what breaks most in a jump like this.",
        "If you ship web, confirm the output mode before deploying.",
        "Test on real devices with iOS 27 and on a mid-range Android before releasing."
      ]
    },
    {
      "kind": "p",
      "text": "I wrote about the previous version in [Expo SDK 57 and the New Architecture](/blog/expo-sdk-57-nueva-arquitectura); this jump is the natural follow-up."
    }
  ],
  "sources": [
    {
      "label": "Expo — SDK 58 changelog (15 oct 2026)",
      "url": "https://expo.dev/changelog/sdk-58"
    }
  ]
};
