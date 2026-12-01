# iBus-app

A mobile app for bus and coach drivers to check their daily schedule, inspect stop-by-stop itineraries, and update trip status on the go.

## How to run it

Make sure you have Node.js installed and either Xcode (for iOS Simulator), Android Studio, or Expo Go on your phone.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Metro dev server:
   ```bash
   npx expo start -c
   ```
3. Press `i` to open in the iOS Simulator, `a` for Android, `w` to open in your web browser (or run `npx expo start --web`), or scan the QR code in Expo Go.

**Logging in:** There's no real backend hooked up for auth yet, so any valid-looking phone number (10–15 digits) and any password with 6+ characters will let you in.

---

## Key decisions & trade-offs

- **Simple UI, restrained animations & blue palette:** I intentionally kept the interface clean with straightforward animations and a high-contrast blue/dark-slate palette (`#2B44FF` header & actions paired with `#0B0E14` assignment cards). For a driver app, readability at a glance—often in a sunlit cab or early-morning shift—matters way more than flashy transitions. Blue feels calm, trustworthy, and clear for transit/navigation, and keeping animations simple ensures drivers can check times, stops, and update trip status quickly without visual clutter getting in the way.
- **Cross-platform support (iOS, Android & Web):** The app runs on Web as well as mobile. On iOS (`NativeAppNavigator`), it uses `createNativeBottomTabNavigator` from `@react-navigation/bottom-tabs/unstable` for the native `UITabBarController` "Liquid Glass" frosted bar and SF Symbols. Since native tabs and SF Symbols are iOS-specific, Web and Android fall back cleanly to `WebAppNavigator` with standard bottom tabs and Lucide icons, and the screens constrain their max-width and padding so the layout stays proportional in a desktop browser.
- **Zustand + AsyncStorage for auth state:** I started with a basic React Context for login state, then moved to a small Zustand store (`useAuthStore`) with the `persist` middleware backed by AsyncStorage. It keeps `isLogined` alive across app reloads without boilerplate providers in `App.tsx`.
- **Custom Reanimated calendar + bottom sheet:** The horizontal week strip and month picker (`HorizontalCalendarPicker` & `MonthPicker`) are built with `react-native-gesture-handler` and `react-native-reanimated` worklets on native (with click-friendly week/month controls on Web). It stays responsive without pulling in a heavy third-party calendar library.
- **Native system popups (`Alert.alert` / `Alert.prompt`) with Web fallbacks:** Changing an assignment's status or editing the driver's name in Profile uses native OS dialogs on mobile (and an inline selector / `window.prompt` on Web). It's fast to use one-handed, though `Alert.prompt` is iOS-focused on mobile and would eventually need a cross-platform bottom sheet for Android parity.
- **Writing back to `data/data.json` via Metro middleware:** Since bundled JSON imports in React Native are read-only at runtime, I added a tiny `POST /__data` middleware in `metro.config.js` (called by `utils/saveDataJson.ts`). When you change a trip status or edit your driver name during development, it actually writes the updated JSON back to `data/data.json` on disk. Obviously this only works while connected to the local Metro server—in production this would be a normal `PATCH`/`PUT` to an API.

---

## What I left out

- **Android input dialog for "Edit name":** `Alert.prompt` works nicely on iOS, but React Native doesn't support `Alert.prompt` natively on Android.
- **Offline sync queue:** If a driver changes a trip status in a dead zone (tunnel, rural highway), there isn't a retry queue yet to sync that update once connectivity comes back.
- **Push notifications & live GPS/map view:** Drivers only see static stop names and times right now—no turn-by-turn deep links to Apple/Google Maps or alerts when dispatch updates a route.

---

## What I would do next

1. **Hook up a real API + TanStack Query (or Zustand async actions):** Replace `data.json` and the Metro file-writer hack with real endpoints, optimistic status updates, and offline mutation queuing.
2. **Replace `Alert.prompt` with our `BottomSheet` component:** Reuse `components/ui/BottomSheet.tsx` for editing the driver profile and changing trip status so the experience is identical on both iOS and Android.
3. **Add dot indicators on the calendar:** `HorizontalCalendarPicker` already supports a `markedDates` prop—I'd pass the dates from `data.assignments` into it so drivers can immediately see which days of the week have scheduled runs.
4. **Map deep-linking on stops:** Make each stop in the itinerary tappable to open the address directly in Google Maps / Apple Maps.
5. **Add unit & component tests:** Add Jest + React Native Testing Library coverage for the date math in `utils/calendar.ts`, login validation, and itinerary expansion.
6. **Add a real-time map:** Show each bus's live location, route, and estimated arrival times, similar to the trip tracking experience in Uber.
7. **Build an Uber- or Bolt-style experience for buses:** Let passengers find and book bus rides, track their bus, and receive trip updates, while drivers manage their assigned trips in the app.
