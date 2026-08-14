# Shared copy-paste kit

Copy this entire `lib/shared/` folder into a new Flutter app.

## Contents

- `responsive/` — breakpoints, padding, grids
- `theme/` — tokens (colors + brand), theme, text, theme scope
- `feedback/` — `AppFeedback` (toasts), `AppDialogs`
- `shell/` — scaffold, app bar, drawer, bottom nav, nav types, session chrome
- `widgets/` — image/avatar, card/buttons/action bar, form grid, search, list states, info card
- `shared.dart` — barrel export

## Wire-up in the new app

1. `import 'package:your_app/shared/shared.dart';`
2. Wrap root with `AppThemeScope`
3. `scaffoldMessengerKey: AppFeedback.scaffoldMessengerKey` on `MaterialApp`
4. Set `AppImage.urlOf = YourApiConfig.imageUrl;` if needed
5. Wrap `MaterialApp` child with `AppSessionChrome` (user + logout)
6. Edit `AppTokens` (colors, logo path, brand lines)
7. Keep product menus/pages **outside** shared
