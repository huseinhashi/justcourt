import 'package:dio/dio.dart';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/enums.dart';
import '../../core/app_validators.dart';
import '../../providers/cases_provider.dart';
import '../../shared/shared.dart';
import '../../widgets/court_page_shell.dart';
import '../../widgets/enum_field.dart';

class RegisterCaseScreen extends StatefulWidget {
  const RegisterCaseScreen({super.key});

  @override
  State<RegisterCaseScreen> createState() => _RegisterCaseScreenState();
}

class _RegisterCaseScreenState extends State<RegisterCaseScreen> {
  final _formKey = GlobalKey<FormState>();
  final _description = TextEditingController();
  final _accused = TextEditingController();
  final _complainant = TextEditingController();
  String _title = '';
  bool _loading = false;
  List<PlatformFile> _files = [];

  @override
  void dispose() {
    _description.dispose();
    _accused.dispose();
    _complainant.dispose();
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
    if (!_formKey.currentState!.validate()) return;
    if (_title.trim().isEmpty) {
      AppFeedback.error(context, 'Title is required');
      return;
    }

    final docs = <MultipartFile>[];
    for (final f in _files) {
      if (f.bytes != null) {
        docs.add(MultipartFile.fromBytes(f.bytes!, filename: f.name));
      }
    }

    setState(() => _loading = true);
    final err = await context.read<CasesProvider>().registerCase(
          title: _title.trim(),
          description: _description.text.trim(),
          accusedName: _accused.text.trim(),
          complainantName: _complainant.text.trim(),
          documents: docs,
        );
    if (!mounted) return;
    setState(() => _loading = false);

    if (err != null) {
      AppFeedback.error(context, err);
    } else {
      AppFeedback.success(context, 'Case registered');
      setState(() {
        _title = '';
        _files = [];
        _description.clear();
        _accused.clear();
        _complainant.clear();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return CourtPageShell(
      title: 'Register case',
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            EnumField(
              label: 'Title',
              options: criminalCaseTitles,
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
            TextFormField(
              controller: _accused,
              textCapitalization: TextCapitalization.words,
              inputFormatters: AppValidators.nameFormatters,
              decoration: const InputDecoration(labelText: 'Accused name'),
              validator: (v) => AppValidators.name(v, label: 'Accused name'),
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _complainant,
              textCapitalization: TextCapitalization.words,
              inputFormatters: AppValidators.nameFormatters,
              decoration: const InputDecoration(
                labelText: 'Complainant name (optional)',
              ),
              validator: (v) => AppValidators.name(
                v,
                required: false,
                label: 'Complainant name',
              ),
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
              child: Text(_loading ? 'Submitting…' : 'Register case'),
            ),
          ],
        ),
      ),
    );
  }
}
