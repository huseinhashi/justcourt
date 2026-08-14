import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../core/app_routes.dart';
import '../../core/api_client.dart';
import '../../models/court_models.dart';
import '../../providers/auth_provider.dart';
import '../../providers/cases_provider.dart';
import '../../providers/lawyers_provider.dart';
import '../../shared/shared.dart';

class CaseDetailScreen extends StatefulWidget {
  const CaseDetailScreen({super.key});

  @override
  State<CaseDetailScreen> createState() => _CaseDetailScreenState();
}

class _CaseDetailScreenState extends State<CaseDetailScreen> {
  int? _selectedLawyerId;
  bool _attaching = false;
  bool _changingLawyer = false;
  int? _loadedId;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final id = CaseRouteArgs.idFrom(ModalRoute.of(context)?.settings.arguments);
    if (id > 0 && id != _loadedId) {
      _loadedId = id;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        context.read<CasesProvider>().loadDetail(id);
        context.read<LawyersProvider>().loadApproved();
      });
    }
  }

  Future<void> _saveLawyer(CourtCase c, {required bool isChange}) async {
    final lawyerId = _selectedLawyerId ?? c.lawyerId;
    if (lawyerId == null) {
      AppFeedback.error(context, 'Select a lawyer');
      return;
    }
    if (isChange) {
      final ok = await AppDialogs.confirm(
        context,
        title: 'Change lawyer',
        message: 'This replaces the current lawyer on the case. Continue?',
        confirmLabel: 'Change',
        cancelLabel: 'Cancel',
      );
      if (!ok || !mounted) return;
    }
    setState(() => _attaching = true);
    final err = await context.read<CasesProvider>().attachLawyer(c.id, lawyerId);
    if (!mounted) return;
    setState(() {
      _attaching = false;
      if (err == null) _changingLawyer = false;
    });
    if (err != null) {
      AppFeedback.error(context, err);
    } else {
      AppFeedback.success(
        context,
        isChange ? 'Lawyer changed' : 'Lawyer attached',
      );
    }
  }

  Future<void> _openDocument(String? path) async {
    final href = ApiConfig.fileUrl(path);
    if (href.isEmpty) return;
    final ok = await launchUrl(
      Uri.parse(href),
      mode: LaunchMode.externalApplication,
    );
    if (!ok && mounted) {
      AppFeedback.error(context, 'Could not open document');
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final cases = context.watch<CasesProvider>();
    final c = cases.detail;

    return Scaffold(
      backgroundColor: AppTokens.pageBg,
      appBar: AppBar(
        title: Text(c?.caseNumber ?? 'Case'),
        backgroundColor: AppTokens.primary,
        foregroundColor: Colors.white,
      ),
      body: cases.loading && c == null
          ? const AppLoadingState()
          : c == null
              ? AppErrorBanner(
                  message: cases.error ?? 'Case not found',
                  onRetry: () {
                    final id = CaseRouteArgs.idFrom(
                      ModalRoute.of(context)?.settings.arguments,
                    );
                    context.read<CasesProvider>().loadDetail(id);
                  },
                )
              : ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Text(c.title, style: AppText.sectionTitle(context)),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        _StatusChip(label: c.statusLabel),
                        if (c.caseType.isNotEmpty)
                          _StatusChip(label: c.typeLabel),
                      ],
                    ),
                    if (c.description != null && c.description!.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      Text(c.description!),
                    ],
                    const SizedBox(height: 16),
                    _MetaLine(label: 'Court', value: c.courtName),
                    _MetaLine(label: 'Filed by', value: c.filerName),
                    _MetaLine(label: 'Lawyer', value: c.lawyerName),
                    _MetaLine(label: 'Judge', value: c.judgeName),
                    const SizedBox(height: 20),
                    Text('Parties', style: AppText.sectionTitle(context)),
                    if (c.parties.isEmpty)
                      Text('No parties listed.',
                          style: AppText.smallMuted(context))
                    else
                      ...c.parties.map(
                        (p) => ListTile(
                          contentPadding: EdgeInsets.zero,
                          title: Text(p.name),
                          subtitle: Text(p.roleLabel),
                        ),
                      ),
                    if (c.summons.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      Text('Summons', style: AppText.sectionTitle(context)),
                      ...c.summons.map(
                        (s) => ListTile(
                          contentPadding: EdgeInsets.zero,
                          title: Text('Summons #${s.id}'),
                          subtitle: Text(s.status.replaceAll('_', ' ')),
                        ),
                      ),
                    ],
                    if (c.hearings.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      Text('Hearings', style: AppText.sectionTitle(context)),
                      ...c.hearings.map((h) {
                        final when =
                            '${h.date ?? ''} ${h.time ?? ''}'.trim();
                        return ListTile(
                          contentPadding: EdgeInsets.zero,
                          title: Text(when.isEmpty ? h.status : when),
                          subtitle: Text(
                            [
                              h.status.replaceAll('_', ' '),
                              if (h.outcome != null && h.outcome!.isNotEmpty)
                                'Outcome: ${h.outcome}',
                            ].join(' · '),
                          ),
                        );
                      }),
                    ],
                    if (c.documents.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      Text('Documents', style: AppText.sectionTitle(context)),
                      ...c.documents.map(
                        (d) => ListTile(
                          contentPadding: EdgeInsets.zero,
                          leading: const Icon(Icons.attach_file),
                          title: Text(d.originalName ?? 'Document'),
                          onTap: () => _openDocument(d.path),
                        ),
                      ),
                    ],
                    if (auth.isCitizen) ...[
                      const SizedBox(height: 20),
                      Text('Lawyer', style: AppText.sectionTitle(context)),
                      const SizedBox(height: 8),
                      if (c.hasLawyer)
                        Text(
                          c.lawyerName ?? 'Lawyer attached',
                          style: const TextStyle(fontWeight: FontWeight.w600),
                        )
                      else
                        Text(
                          'No lawyer on this case yet.',
                          style: AppText.smallMuted(context),
                        ),
                      if (c.canChangeLawyer) ...[
                        const SizedBox(height: 12),
                        if (!c.hasLawyer || _changingLawyer) ...[
                          Consumer<LawyersProvider>(
                            builder: (context, lawyers, _) {
                              final value = lawyers.items.any(
                                (l) =>
                                    l.id == (_selectedLawyerId ?? c.lawyerId),
                              )
                                  ? (_selectedLawyerId ?? c.lawyerId)
                                  : null;
                              return DropdownButtonFormField<int>(
                                // ignore: deprecated_member_use
                                value: value,
                                isExpanded: true,
                                decoration: const InputDecoration(
                                  labelText: 'Approved lawyer',
                                ),
                                items: lawyers.items
                                    .map(
                                      (l) => DropdownMenuItem(
                                        value: l.id,
                                        child: Text(
                                          l.label,
                                          overflow: TextOverflow.ellipsis,
                                          maxLines: 1,
                                        ),
                                      ),
                                    )
                                    .toList(),
                                onChanged: (v) =>
                                    setState(() => _selectedLawyerId = v),
                              );
                            },
                          ),
                          const SizedBox(height: 10),
                          FilledButton(
                            onPressed: _attaching
                                ? null
                                : () => _saveLawyer(c, isChange: c.hasLawyer),
                            child: Text(
                              _attaching
                                  ? 'Saving…'
                                  : c.hasLawyer
                                      ? 'Save change'
                                      : 'Attach lawyer',
                            ),
                          ),
                          if (c.hasLawyer)
                            TextButton(
                              onPressed: _attaching
                                  ? null
                                  : () => setState(() {
                                        _changingLawyer = false;
                                        _selectedLawyerId = c.lawyerId;
                                      }),
                              child: const Text('Cancel'),
                            ),
                        ] else
                          OutlinedButton(
                            onPressed: () => setState(() {
                              _changingLawyer = true;
                              _selectedLawyerId = c.lawyerId;
                            }),
                            child: const Text('Change lawyer'),
                          ),
                      ],
                    ],
                  ],
                ),
    );
  }
}

class _MetaLine extends StatelessWidget {
  final String label;
  final String? value;
  const _MetaLine({required this.label, this.value});

  @override
  Widget build(BuildContext context) {
    final text = value?.trim();
    if (text == null || text.isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Text('$label: $text', style: AppText.smallMuted(context)),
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
