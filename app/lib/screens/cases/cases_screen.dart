import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/app_routes.dart';
import '../../providers/auth_provider.dart';
import '../../providers/cases_provider.dart';
import '../../shared/shared.dart';
import '../../widgets/court_page_shell.dart';

class CasesScreen extends StatefulWidget {
  const CasesScreen({super.key});

  @override
  State<CasesScreen> createState() => _CasesScreenState();
}

class _CasesScreenState extends State<CasesScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<CasesProvider>().loadMine();
    });
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final cases = context.watch<CasesProvider>();

    return CourtPageShell(
      title: 'My cases',
      body: Column(
        children: [
          if (auth.isLawyerPending)
            Material(
              color: const Color(0xFFF4EAD7),
              child: Padding(
                padding: const EdgeInsets.all(12),
                child: Row(
                  children: [
                    const Icon(Icons.info_outline, color: AppTokens.primary),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'Lawyer approval is pending. You can browse cases but cannot file yet.',
                        style: AppText.smallMuted(context).copyWith(
                          color: AppTokens.primary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          Expanded(
            child: RefreshIndicator(
              onRefresh: () => context.read<CasesProvider>().loadMine(),
              child: cases.loading && cases.items.isEmpty
                  ? ListView(
                      children: const [
                        SizedBox(height: 120),
                        AppLoadingState(),
                      ],
                    )
                  : cases.error != null && cases.items.isEmpty
                      ? ListView(
                          children: [
                            Padding(
                              padding: const EdgeInsets.all(16),
                              child: AppErrorBanner(
                                message: cases.error!,
                                onRetry: () =>
                                    context.read<CasesProvider>().loadMine(),
                              ),
                            ),
                          ],
                        )
                      : cases.items.isEmpty
                          ? ListView(
                              children: const [
                                AppEmptyState(
                                  title: 'No cases yet',
                                  message:
                                      'Filed or registered cases will appear here.',
                                  icon: Icons.gavel_outlined,
                                ),
                              ],
                            )
                          : ListView.separated(
                              padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
                              itemCount: cases.items.length,
                              separatorBuilder: (_, _) =>
                                  const SizedBox(height: 12),
                              itemBuilder: (context, i) {
                                final c = cases.items[i];
                                return Material(
                                  color: AppTokens.cardBg,
                                  elevation: 0,
                                  borderRadius: BorderRadius.circular(
                                    AppTokens.radius,
                                  ),
                                  child: InkWell(
                                    borderRadius: BorderRadius.circular(
                                      AppTokens.radius,
                                    ),
                                    onTap: () => Navigator.pushNamed(
                                      context,
                                      AppRoutes.caseDetail,
                                      arguments: CaseRouteArgs(c.id),
                                    ),
                                    child: Container(
                                      padding: const EdgeInsets.all(16),
                                      decoration: BoxDecoration(
                                        borderRadius: BorderRadius.circular(
                                          AppTokens.radius,
                                        ),
                                        border:
                                            Border.all(color: AppTokens.border),
                                        boxShadow: AppTokens.shadowSoft,
                                      ),
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            children: [
                                              Expanded(
                                                child: Text(
                                                  c.caseNumber,
                                                  style: const TextStyle(
                                                    fontWeight: FontWeight.w800,
                                                    letterSpacing: 0.2,
                                                    color: AppTokens.primary,
                                                  ),
                                                ),
                                              ),
                                              _StatusChip(label: c.statusLabel),
                                            ],
                                          ),
                                          const SizedBox(height: 8),
                                          Text(
                                            c.title,
                                            style: const TextStyle(
                                              fontWeight: FontWeight.w600,
                                              fontSize: 15,
                                            ),
                                          ),
                                          if (c.courtName != null) ...[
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
                                                    c.courtName!,
                                                    style: AppText.smallMuted(
                                                      context,
                                                    ),
                                                  ),
                                                ),
                                              ],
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
          ),
        ],
      ),
    );
  }
}

class _StatusChip extends StatelessWidget {
  final String label;
  const _StatusChip({required this.label});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: AppTokens.primarySoft,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: AppTokens.border),
      ),
      child: Text(
        label,
        style: const TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w600,
          color: AppTokens.primary,
        ),
      ),
    );
  }
}
