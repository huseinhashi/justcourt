import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../providers/appointments_provider.dart';
import '../../providers/auth_provider.dart';
import '../../providers/navigation_provider.dart';
import '../../shared/shared.dart';
import '../../widgets/court_page_shell.dart';

class AppointmentsScreen extends StatefulWidget {
  const AppointmentsScreen({super.key});

  @override
  State<AppointmentsScreen> createState() => _AppointmentsScreenState();
}

class _AppointmentsScreenState extends State<AppointmentsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<AppointmentsProvider>().loadMine();
    });
  }

  @override
  Widget build(BuildContext context) {
    final appts = context.watch<AppointmentsProvider>();
    final auth = context.watch<AuthProvider>();

    return CourtPageShell(
      title: 'My requests',
      actions: [
        if (!auth.isLawyerPending)
          Padding(
            padding: const EdgeInsets.only(right: 8),
            child: FilledButton.tonal(
              onPressed: () =>
                  context.read<NavigationProvider>().goToId('services'),
              child: const Text('New request'),
            ),
          ),
      ],
      body: RefreshIndicator(
        onRefresh: () => context.read<AppointmentsProvider>().loadMine(),
        child: appts.loading && appts.items.isEmpty
            ? ListView(
                children: const [
                  SizedBox(height: 120),
                  AppLoadingState(),
                ],
              )
            : appts.items.isEmpty
                ? ListView(
                    children: [
                      AppEmptyState(
                        title: 'No service requests',
                        message: 'Request a court service to get started.',
                        icon: Icons.assignment_outlined,
                        action: auth.isLawyerPending
                            ? null
                            : FilledButton(
                                onPressed: () => context
                                    .read<NavigationProvider>()
                                    .goToId('services'),
                                child: const Text('New request'),
                              ),
                      ),
                    ],
                  )
                : ListView.separated(
                    padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
                    itemCount: appts.items.length,
                    separatorBuilder: (_, _) => const SizedBox(height: 12),
                    itemBuilder: (context, i) {
                      final a = appts.items[i];
                      return Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppTokens.cardBg,
                          borderRadius:
                              BorderRadius.circular(AppTokens.radius),
                          border: Border.all(color: AppTokens.border),
                          boxShadow: AppTokens.shadowSoft,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    a.type,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w700,
                                      fontSize: 16,
                                      color: AppTokens.primary,
                                    ),
                                  ),
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 10,
                                    vertical: 4,
                                  ),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFFF4EAD7),
                                    borderRadius: BorderRadius.circular(999),
                                  ),
                                  child: Text(
                                    a.status.replaceAll('_', ' '),
                                    style: const TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w700,
                                      color: AppTokens.primary,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            if (a.courtName != null &&
                                a.courtName!.isNotEmpty) ...[
                              const SizedBox(height: 8),
                              Row(
                                children: [
                                  const Icon(
                                    Icons.account_balance_outlined,
                                    size: 16,
                                    color: AppTokens.textMuted,
                                  ),
                                  const SizedBox(width: 6),
                                  Expanded(
                                    child: Text(
                                      a.courtName!,
                                      style: AppText.smallMuted(context),
                                    ),
                                  ),
                                ],
                              ),
                            ],
                            if (a.date != null && a.date!.isNotEmpty) ...[
                              const SizedBox(height: 8),
                              Text(
                                '${a.date} ${a.time ?? ''}',
                                style: AppText.smallMuted(context),
                              ),
                            ],
                            if (a.notes != null && a.notes!.isNotEmpty) ...[
                              const SizedBox(height: 10),
                              Text(a.notes!, style: AppText.body(context)),
                            ],
                          ],
                        ),
                      );
                    },
                  ),
      ),
    );
  }
}
