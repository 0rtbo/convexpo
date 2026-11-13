# Convexpo upgrade plan (Nov 2026)

Research date: 2026-11-10. Versions come from the npm registry on that date.

## Status (branch `upgrade/sdk-58`)

Every version bump in the table below is applied. Verified so far:
- `tsc --noEmit` passes for `apps/native`, `packages/backend/convex` and `packages/env`.
- `biome check` is clean.
- `expo install --check` and `expo-doctor` report 20/20.
- `expo export` builds the iOS and Android bundles.
- `convex codegen` succeeds.
- After `expo prebuild --clean`, both native builds pass:
  - The iOS simulator build passes with Xcode 27.0 (27A266a).
  - The Android `assembleDebug` build passes.
- **Xcode beta warning:** the Xcode 27.0 beta (27A5194q) fails to compile react-native-screens 4.30.1 because it renamed the `UIBarMinimization` APIs. Use the release Xcode 27.0.

Changes beyond the plan:
- TypeScript 6 defaults `types` to `[]`. Added `"types": ["node"]` to `packages/backend/convex/tsconfig.json` and `@types/node` to `packages/env` and `packages/backend`.
- Biome 2.6:
  - Ran `biome migrate`.
  - Excluded `.agents`, `.heroui-docs`, `ios/`, `android/` and `*.md`. Markdown is newly formatted in 2.6.
  - Allowlisted the HeroUI and native-tabs label components for the new `noReactNativeRawText` rule.
- Regenerated `convex/_generated` for the 0.13 component API.

The manual test checklist further down is still open.

## Version table

| Package | Current | Target | Notes |
|---|---|---|---|
| **Expo SDK** (`expo`) | ^55.0.0 | ~58.0.23 | Three major SDK versions |
| expo-router | ~55.0.2 | ~58.0.30 | |
| react / react-dom | 19.2.0 | 19.3.0 | Pinned by SDK 58 |
| react-native | 0.83.2 | 0.88.1 | Pinned by SDK 58 |
| react-native-reanimated | 4.2.1 | 4.7.1 | |
| react-native-worklets | 0.7.2 | 0.13.0 | |
| react-native-gesture-handler | ~2.30.0 | ~3.3.0 | **Major version**. The app only uses `GestureHandlerRootView`, which is unchanged |
| react-native-screens | ~4.23.0 | ~4.30.1 | |
| react-native-safe-area-context | ~5.6.0 | ~5.11.1 | |
| react-native-keyboard-controller | 1.20.7 | 1.22.7 | |
| react-native-svg | 15.15.3 | 15.16.0 | |
| react-native-web | ^0.21.0 | ~0.21.4 | |
| expo-* modules | ~55.x | ~58.x | Use `expo install --fix` |
| expo-symbols | — | ~58.0.4 | **New**. Needed for Android `md` icons in native tabs |
| @react-navigation/native-stack, /elements | ^7 / ^2 | **remove** | SDK 56 reworked expo-router |
| **better-auth** + @better-auth/expo | 1.4.9 | 1.7.20 | Stay below 1.8, which is still beta |
| @better-auth/core | — | 1.7.20 | **New**. Peer dependency of the expo plugin |
| **@convex-dev/better-auth** | ^0.10.11 | ^0.13.0 | Peer dependency: better-auth `>=1.7.16 <1.8` |
| convex | ^1.32.0 | ^1.49.0 | |
| @convex-dev/resend | ^0.2.3 | ^0.2.10 | No breaking changes |
| convex-helpers | — | ^0.1.128 | **New**. Peer dependency of resend |
| zod | ^4.1.13 | ^4.6.7 | better-auth needs ^4.5.4 |
| **heroui-native** | 1.0.0-rc.3 | ^1.0.11 | Stable release |
| uniwind | ^1.4.0 | ^1.13.2 | heroui 1.0.11 **requires** 1.13 or later |
| tailwindcss | ^4.1.18 | ^4.3.5 | |
| tailwind-merge | ^3.4.0 | ^3.7.0 | |
| tailwind-variants | ^3.2.2 | ^3.3.1 | **Stay on v3**. heroui requires ^3.2.2, and v4 has breaking changes |
| @gorhom/bottom-sheet | ^5 (5.2.8 installed) | ^5.2.14 | heroui requires ^5.2.9 |
| @tanstack/react-form | ^1.28.0 | ^1.33.5 | |
| @expo/vector-icons | ^15.0.3 | ^15.1.1 | Being deprecated. Keep it for now |
| **typescript** | ^5 (5.9.3) | ~6.0.3 | SDK 56 or later requires TS 6.0.3 or later. TS 7.0 is out, but don't move to it yet |
| @types/react | ~19.2.10 | ~19.3.0 | |
| @types/node | ^24 | ^24 | Matches Node 24 LTS |
| bun (`packageManager`) | 1.3.3 | 1.4.4 | |
| turbo | ^2.6.3 | ^2.11.10 | |
| @biomejs/biome | ^2.2.0 | ^2.6.6 | Run `biome migrate --write` |
| @t3-oss/env-core | ^0.13.1 | ^0.13.11 | |
| dotenv | ^17.2.2 | ^17 (hold) | 18.0 came out in Sep 2026, but its changelog isn't reviewed. Bump it separately |

## Code and config changes

### Tooling
- Root `package.json`: set `packageManager` to `bun@1.4.4` and make the catalog bumps from the table above.
- `apps/native/tsconfig.json`: drop `baseUrl`. TS 6 deprecates it and TS 7 removes it. `paths` resolve relative to the tsconfig without it.
- `biome.json`: run `bunx biome migrate --write` to update the `$schema` and rename any moved rules.

### Auth backend (`packages/backend`)
- `convex/auth.ts`: add `baseURL: process.env.CONVEX_SITE_URL` to `betterAuth({...})`. The 0.10+ guide requires it when you use `crossDomain` or Expo Web. Everything else stays: `better-auth/minimal`, `expo()`, `crossDomain`, `convex()`, and the dev-only `exp://` trusted origins.
- Add the `convex-helpers` and `@better-auth/core` deps.
- No schema generation and no migration. The repo uses the packaged component, not a local install.
- `http.ts`, `convex.config.ts`, `auth.config.ts` and `schema.ts` need no change.

### Native app (`apps/native`)
- Run `bunx expo install expo@^58.0.0`, then `bunx expo install --fix`. This aligns every native dep with SDK 58.
- Run `npx expo-codemod sdk-56-expo-router-react-navigation-replace`. It rewrites `@react-navigation/*` imports.
  - `hooks/useNavigationOptions.ts` imports the `NativeStackNavigationOptions` type and needs a manual fix. expo-router 58 has `expo-router/native-stack` and `expo-router/react-navigation` entry points to import it from.
  - After that, remove the `@react-navigation/native-stack` and `@react-navigation/elements` deps.
- `app/(root)/(main)/_layout.tsx`: change the import from `expo-router/unstable-native-tabs` to `expo-router/native-tabs`. The old path still exists in 58, but it's the deprecated alias. Add `expo-symbols`.
- `app/(root)/_layout.tsx`: in SDK 58, a failed `Stack.Protected` guard renders a redirect instead of removing the route. `initialRouteName` is replaced by `unstable_settings.anchor`. Check the existing `unstable_settings`.
- `global.css`: wrap the theme overrides as `@layer theme { :root { @variant light {…} @variant dark {…} } }`. heroui 1.0.11 requires this; without it, the overrides can silently stop applying. You can also drop the redundant `@source "./node_modules/heroui-native/lib"`.
- `metro.config.js`: no change. `wrapWithReanimatedMetroConfig` is optional but harmless.
- `android/` and `ios/` are gitignored, so regenerate them with `bunx expo prebuild --clean`. That also picks up the SDK 58 SceneDelegate and Android R8 defaults.
- RN 0.88 removed `InteractionManager`, the `Touchable` root export, `Modal animated`, and the `StatusBar` props `backgroundColor` and `translucent`. Grep for these during the upgrade.

### Docs and templates
- Regenerate the HeroUI docs index with `npx heroui-cli@latest agents-md --native --output AGENTS.md`, and add `.heroui-docs/` to `.gitignore`.
- In `README.md`, change "SDK 55" to "SDK 58" and "Hero UI Native RC" to stable. Update the version in `bts.jsonc` if you keep the file.

## Order of work
Each step should leave the repo installable and type-checking.

1. Tooling (bun, turbo, biome, TS 6, tsconfig `baseUrl`)
2. Backend and auth (convex, better-auth 1.7, Convex Better Auth 0.13, resend, zod). Check with `convex dev`.
3. Expo SDK 58, plus the router codemod, native tabs and prebuild `--clean`
4. UI (heroui 1.0.11, uniwind 1.13, tailwind, `global.css`)
5. Verify: `bun run check-types`, `bun run check`, then iOS and Android dev builds.

## Test checklist (manual)
- [ ] Fresh clone → `bun install` → `bun run dev:setup` → `bun run dev` spins up
- [ ] iOS simulator and Android emulator build and launch, and the splash screen hides
- [ ] Email/password sign up, sign in, sign out and delete account. Since 1.6, delete may require a recent sign-in more often.
- [ ] Apple sign-in on a real device. better-auth 1.7 has stricter ID-token nonce checks, which is **unverified**.
- [ ] Google OAuth redirect back into the app (`myapp://`)
- [ ] Native tabs: icons and selected color on iOS and Android
- [ ] Light/dark theme switch applies the HeroUI theme overrides
- [ ] Expo Web (crossDomain) sign-in works

## Open risks
- Apple ID-token sign-in without a nonce on better-auth 1.7 is untested.
- SDK 56 replaced the global `fetch` with `expo/fetch`. The Convex and better-auth clients should be fine, but this is unverified.
- heroui 1.0.11 changed its CSS layer order, so the app's `className` overrides now win over component defaults. Check custom-styled buttons and inputs visually.
- `Trigger.Icon selectedColor` on native tabs: the current docs point to `tintColor` on `NativeTabs`.

## Sources
- Expo: expo.dev/changelog/sdk-56, sdk-57, sdk-58; docs.expo.dev/router/migrate/sdk-55-to-56, sdk-57-to-58
- Gesture Handler 3: docs.swmansion.com/react-native-gesture-handler/docs/guides/upgrading-to-3
- Better Auth: better-auth.com/docs/guides/1-7-upgrade-guide; better-auth.com/blog/1-5, 1-6, 1-7
- Convex Better Auth: labs.convex.dev/better-auth/upgrading/from-0-10; github.com/get-convex/better-auth CHANGELOG
- HeroUI Native: heroui.com/docs/native/releases/v1-0-11; github.com/heroui-inc/heroui-native/releases
- Uniwind: github.com/uni-stack/uniwind/releases
