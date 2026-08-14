import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../providers/notifications_provider.dart';
import '../../shared/shared.dart';
import '../../widgets/court_page_shell.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<NotificationsProvider>().load();
    });
  }

  @override
  Widget build(BuildContext context) {
    final n = context.watch<NotificationsProvider>();

    return CourtPageShell(
      title: 'Notifications',
      actions: [
        if (n.unreadCount > 0)
          TextButton(
            onPressed: () => context.read<NotificationsProvider>().markAllRead(),
            child: const Text('Mark all'),
          ),
      ],
      body: RefreshIndicator(
        onRefresh: () => context.read<NotificationsProvider>().load(),
        child: n.loading && n.items.isEmpty
            ? ListView(
                children: const [
                  SizedBox(height: 120),
                  AppLoadingState(),
                ],
              )
            : n.items.isEmpty
                ? ListView(
                    children: const [
                      AppEmptyState(
                        title: 'No notifications',
                        message: 'Updates about cases and services appear here.',
                        icon: Icons.notifications_none,
                      ),
                    ],
                  )
                : ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: n.items.length,
                    separatorBuilder: (_, _) => const SizedBox(height: 8),
                    itemBuilder: (context, i) {
                      final item = n.items[i];
                      return Material(
                        color: item.isRead
                            ? AppTokens.cardBg
                            : AppTokens.primarySoft,
                        borderRadius:
                            BorderRadius.circular(AppTokens.radiusSmall),
                        child: InkWell(
                          borderRadius:
                              BorderRadius.circular(AppTokens.radiusSmall),
                          onTap: () {
                            if (!item.isRead) {
                              context
                                  .read<NotificationsProvider>()
                                  .markRead(item.id);
                            }
                          },
                          child: Container(
                            padding: const EdgeInsets.all(14),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(
                                AppTokens.radiusSmall,
                              ),
                              border: Border.all(color: AppTokens.border),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  item.message,
                                  style: TextStyle(
                                    fontWeight: item.isRead
                                        ? FontWeight.w400
                                        : FontWeight.w600,
                                  ),
                                ),
                                if (item.createdAt != null) ...[
                                  const SizedBox(height: 6),
                                  Text(
                                    item.createdAt!,
                                    style: AppText.smallMuted(context),
                                  ),
                                ],
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
      ),
    );
  }
}
