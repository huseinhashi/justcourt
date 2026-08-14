import 'package:dio/dio.dart';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/enums.dart';
import '../../core/app_validators.dart';
import '../../providers/auth_provider.dart';
import '../../providers/cases_provider.dart';
import '../../providers/citizens_provider.dart';
import '../../providers/courts_provider.dart';
import '../../shared/shared.dart';
import '../../widgets/court_page_shell.dart';
import '../../widgets/enum_field.dart';

class FileCaseScreen extends StatefulWidget {
  const FileCaseScreen({super.key});

  @override
  State<FileCaseScreen> createState() => _FileCaseScreenState();
}

class _FileCaseScreenState extends State<FileCaseScreen> {
  final _formKey = GlobalKey<FormState>();
  final _description = TextEditingController();
  final _defendantName = TextEditingController();
  final _defendantPhone = TextEditingController();
  String _title = '';
  int? _courtId;
  int? _clientId;
  bool _loading = false;
  List<PlatformFile> _files = [];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<CourtsProvider>().load();
      if (context.read<AuthProvider>().isLawyer) {
        context.read<CitizensProvider>().load();
      }
    });
  }

  @override
  void dispose() {
    _description.dispose();
    _defendantName.dispose();
    _defendantPhone.dispose();
    super.dispose();
  }

  Future<void> _pick() async {
    final result = await FilePicker.platform.pickFiles(
      allowMultiple: true,
      withData: true,
    );
    if (result == null) return;
    setState(() => _files = result.files);
  }

  Future<void> _submit() async {
    final auth = context.read<AuthProvider>();
    if (auth.isLawyerPending) {
      AppFeedback.error(
        context,
        'Lawyer approval is required before filing a case.',
      );
      return;
    }
    if (!_formKey.currentState!.validate()) return;
    if (_title.trim().isEmpty) {
      AppFeedback.error(context, 'Title is required');
      return;
    }
    if (_courtId == null) {
      AppFeedback.error(context, 'Select a court');
      return;
    }
    if (auth.isLawyer && _clientId == null) {
      AppFeedback.error(context, 'Select a client');
      return;
    }

    final docs = <MultipartFile>[];
    for (final f in _files) {
      if (f.bytes != null) {
        docs.add(MultipartFile.fromBytes(f.bytes!, filename: f.name));
      }
    }

    setState(() => _loading = true);
    final err = await context.read<CasesProvider>().fileCase(
          title: _title.trim(),
          description: _description.text.trim(),
          courtId: _courtId!,
          defendantName: _defendantName.text.trim(),
          defendantPhone: _defendantPhone.text.trim(),
          clientId: auth.isLawyer ? _clientId : null,
          documents: docs,
        );
    if (!mounted) return;
    setState(() => _loading = false);

    if (err != null) {
      AppFeedback.error(context, err);
    } else {
      AppFeedback.success(context, 'Case filed');
      _formKey.currentState!.reset();
      setState(() {
        _title = '';
        _courtId = null;
        _clientId = null;
        _files = [];
        _description.clear();
        _defendantName.clear();
        _defendantPhone.clear();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final courts = context.watch<CourtsProvider>();
    final citizens = context.watch<CitizensProvider>();

    return CourtPageShell(
      title: 'File a case',
      body: auth.isLawyerPending
          ? const AppEmptyState(
              title: 'Approval required',
              message:
                  'Your lawyer account must be approved before you can file cases.',
              icon: Icons.lock_outline,
            )
          : Form(
              key: _formKey,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  EnumField(
                    label: 'Title',
                    options: civilCaseTitles,
                    value: _title,
                    onChanged: (v) => setState(() => _title = v),
                    required: true,
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _description,
                    maxLines: 4,
                    decoration: const InputDecoration(labelText: 'Description'),
                    validator: (v) => AppValidators.minLength(
                      v,
                      min: 5,
                      label: 'Description',
                    ),
                  ),
                  const SizedBox(height: 14),
                  DropdownButtonFormField<int>(
                    // ignore: deprecated_member_use
                    value: _courtId,
                    isExpanded: true,
                    decoration: const InputDecoration(labelText: 'Court'),
                    items: courts.items
                        .map(
                          (c) => DropdownMenuItem(
                            value: c.id,
                            child: Text(
                              c.label,
                              overflow: TextOverflow.ellipsis,
                              maxLines: 1,
                            ),
                          ),
                        )
                        .toList(),
                    onChanged: (v) => setState(() => _courtId = v),
                    validator: (v) => v == null ? 'Required' : null,
                  ),
                  if (auth.isLawyer) ...[
                    const SizedBox(height: 14),
                    DropdownButtonFormField<int>(
                      // ignore: deprecated_member_use
                      value: _clientId,
                      isExpanded: true,
                      decoration: const InputDecoration(labelText: 'Client'),
                      items: citizens.items
                          .map(
                            (c) => DropdownMenuItem(
                              value: c.id,
                              child: Text(
                                c.label,
                                overflow: TextOverflow.ellipsis,
                                maxLines: 1,
                              ),
                            ),
                          )
                          .toList(),
                      onChanged: (v) => setState(() => _clientId = v),
                      validator: (v) => v == null ? 'Required' : null,
                    ),
                  ],
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _defendantName,
                    textCapitalization: TextCapitalization.words,
                    inputFormatters: AppValidators.nameFormatters,
                    decoration:
                        const InputDecoration(labelText: 'Defendant name'),
                    validator: (v) =>
                        AppValidators.name(v, label: 'Defendant name'),
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _defendantPhone,
                    keyboardType: TextInputType.phone,
                    inputFormatters: AppValidators.phoneFormatters,
                    decoration: const InputDecoration(
                      labelText: 'Defendant phone (optional)',
                    ),
                    validator: (v) => AppValidators.phone(v, required: false),
                  ),
                  const SizedBox(height: 14),
                  OutlinedButton.icon(
                    onPressed: _pick,
                    icon: const Icon(Icons.attach_file),
                    label: Text(
                      _files.isEmpty
                          ? 'Documents (optional)'
                          : '${_files.length} file(s)',
                    ),
                  ),
                  const SizedBox(height: 20),
                  FilledButton(
                    onPressed: _loading ? null : _submit,
                    child: Text(_loading ? 'Submitting…' : 'File case'),
                  ),
                ],
              ),
            ),
    );
  }
}
