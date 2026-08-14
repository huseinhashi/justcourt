import 'package:flutter/material.dart';

import '../shared/theme/app_text.dart';
import '../shared/theme/app_tokens.dart';

/// Court-branded auth layout (navy header wash + paper form card).
class CourtAuthScaffold extends StatelessWidget {
  final Widget child;
  final String? footerHint;

  const CourtAuthScaffold({
    super.key,
    required this.child,
    this.footerHint,
  });

  @override
  Widget build(BuildContext context) {
    final bottom = MediaQuery.paddingOf(context).bottom;

    return Scaffold(
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: const BoxDecoration(gradient: AppTokens.authBackdrop),
        child: SafeArea(
          child: SingleChildScrollView(
            padding: EdgeInsets.fromLTRB(20, 28, 20, 24 + bottom),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  AppTokens.brandLine1,
                  textAlign: TextAlign.center,
                  style: AppText.displayBold(context).copyWith(
                    color: Colors.white,
                    fontSize: 28,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  AppTokens.brandLine2,
                  textAlign: TextAlign.center,
                  style: AppText.smallMuted(context).copyWith(
                    color: AppTokens.accent,
                    fontWeight: FontWeight.w600,
                    letterSpacing: 0.4,
                  ),
                ),
                const SizedBox(height: 28),
                child,
                if (footerHint != null) ...[
                  const SizedBox(height: 20),
                  Text(
                    footerHint!,
                    textAlign: TextAlign.center,
                    style: AppText.smallMuted(context).copyWith(
                      color: AppTokens.textMuted,
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class CourtAuthPanel extends StatelessWidget {
  final Widget child;

  const CourtAuthPanel({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(18, 20, 18, 18),
      decoration: BoxDecoration(
        color: AppTokens.cardBg,
        borderRadius: BorderRadius.circular(AppTokens.radius),
        boxShadow: AppTokens.shadow,
        border: Border.all(color: AppTokens.border),
      ),
      child: child,
    );
  }
}
