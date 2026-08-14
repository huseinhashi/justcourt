import 'package:flutter/material.dart';

import '../shared/shared.dart';

/// Simple page chrome: menu + title, paper body.
class CourtPageShell extends StatelessWidget {
  final String title;
  final Widget body;
  final List<Widget>? actions;
  final bool showMenu;

  const CourtPageShell({
    super.key,
    required this.title,
    required this.body,
    this.actions,
    this.showMenu = true,
  });

  @override
  Widget build(BuildContext context) {
    final shell = ShellActions.maybeOf(context);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SafeArea(
          bottom: false,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(8, 4, 8, 8),
            child: Row(
              children: [
                if (showMenu && shell != null)
                  IconButton(
                    onPressed: shell.openMenu,
                    icon: const Icon(Icons.menu_rounded),
                    color: AppTokens.primary,
                  )
                else
                  const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    title,
                    style: AppText.sectionTitle(context).copyWith(
                      color: AppTokens.primary,
                      fontSize: 20,
                    ),
                  ),
                ),
                ...?actions,
              ],
            ),
          ),
        ),
        Expanded(child: body),
      ],
    );
  }
}
