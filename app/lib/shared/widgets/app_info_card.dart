import 'package:flutter/material.dart';

import '../theme/app_text.dart';
import 'app_widgets.dart';

/// Label / value rows inside a card (table → card pattern).
class AppInfoCard extends StatelessWidget {
  final String title;
  final Map<String, String> fields;
  final Widget? trailing;
  final VoidCallback? onTap;

  const AppInfoCard({
    super.key,
    required this.title,
    required this.fields,
    this.trailing,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return AppCard(
      onTap: onTap,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(title, style: AppText.sectionTitle(context)),
              ),
              ?trailing,
            ],
          ),
          if (fields.isNotEmpty) ...[
            const SizedBox(height: 10),
            for (final e in fields.entries) ...[
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SizedBox(
                      width: 88,
                      child: Text(e.key, style: AppText.smallMuted(context)),
                    ),
                    Expanded(
                      child: Text(e.value, style: AppText.body(context)),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ],
      ),
    );
  }
}
