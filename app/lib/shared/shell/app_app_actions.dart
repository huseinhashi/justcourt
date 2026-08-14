import 'package:flutter/material.dart';

import '../feedback/app_dialogs.dart';
import '../theme/app_theme_scope.dart';
import '../widgets/app_image.dart';
import 'app_session_chrome.dart';

/// Theme toggle + account menu. Uses [AppSessionChrome] when present.
class AppAppActions extends StatelessWidget {
  final VoidCallback? onOpenProfile;

  const AppAppActions({super.key, this.onOpenProfile});

  @override
  Widget build(BuildContext context) {
    final session = AppSessionChrome.maybeOf(context);
    final scheme = Theme.of(context).colorScheme;
    final buttonBg = Theme.of(context).brightness == Brightness.dark
        ? scheme.surface.withValues(alpha: 0.72)
        : Colors.white.withValues(alpha: 0.88);

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        _RoundButton(
          icon: Theme.of(context).brightness == Brightness.dark
              ? Icons.wb_sunny_rounded
              : Icons.nightlight_round,
          bg: buttonBg,
          onTap: () => AppThemeScope.of(context).toggleLightDark(),
        ),
        const SizedBox(width: 8),
        PopupMenuButton<String>(
          tooltip: 'Account',
          offset: const Offset(0, 48),
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          itemBuilder: (_) => [
            PopupMenuItem(
              value: 'profile',
              child: Row(
                children: [
                  Icon(Icons.person_outline, color: scheme.primary),
                  const SizedBox(width: 12),
                  const Text('Profile'),
                ],
              ),
            ),
            PopupMenuItem(
              value: 'logout',
              child: Row(
                children: [
                  Icon(Icons.logout_rounded, color: scheme.error),
                  const SizedBox(width: 12),
                  const Text('Logout'),
                ],
              ),
            ),
          ],
          onSelected: (value) async {
            if (value == 'profile') {
              onOpenProfile?.call();
            } else if (value == 'logout') {
              final ok = await AppDialogs.confirm(
                context,
                title: 'Logout',
                message: 'Are you sure you want to logout?',
                confirmLabel: 'Logout',
                cancelLabel: 'Cancel',
              );
              if (ok && context.mounted && session != null) {
                await session.onLogout(context);
              }
            }
          },
          child: Material(
            color: buttonBg,
            shape: const CircleBorder(),
            child: Padding(
              padding: const EdgeInsets.all(2),
              child: AppAvatar(
                imageUrl: session?.profileImageUrl,
                size: 40,
                borderRadius: 20,
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _RoundButton extends StatelessWidget {
  final IconData icon;
  final Color bg;
  final VoidCallback? onTap;

  const _RoundButton({required this.icon, required this.bg, this.onTap});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: bg,
      shape: const StadiumBorder(),
      child: InkWell(
        onTap: onTap,
        customBorder: const StadiumBorder(),
        child: SizedBox(
          width: 44,
          height: 44,
          child: Center(child: Icon(icon, size: 20)),
        ),
      ),
    );
  }
}
