import 'package:dio/dio.dart';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/app_routes.dart';
import '../../core/app_validators.dart';
import '../../providers/auth_provider.dart';
import '../../shared/shared.dart';
import '../../widgets/court_auth_scaffold.dart';

class RegisterLawyerScreen extends StatefulWidget {
  const RegisterLawyerScreen({super.key});

  @override
  State<RegisterLawyerScreen> createState() => _RegisterLawyerScreenState();
}

class _RegisterLawyerScreenState extends State<RegisterLawyerScreen> {
  final _formKey = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _email = TextEditingController();
  final _phone = TextEditingController();
  final _bar = TextEditingController();
  final _password = TextEditingController();
  bool _loading = false;
  bool _showPass = false;
  List<PlatformFile> _files = [];

  @override
  void dispose() {
    _name.dispose();
    _email.dispose();
    _phone.dispose();
    _bar.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _pickFiles() async {
    final result = await FilePicker.platform.pickFiles(
      allowMultiple: true,
      withData: true,
    );
    if (result == null) return;
    setState(() => _files = result.files.take(5).toList());
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    final multipart = <MultipartFile>[];
    for (final f in _files) {
      if (f.bytes != null) {
        multipart.add(
          MultipartFile.fromBytes(f.bytes!, filename: f.name),
        );
      }
    }

    setState(() => _loading = true);
    final error = await context.read<AuthProvider>().registerLawyer(
          fullName: _name.text.trim(),
          email: _email.text.trim(),
          password: _password.text,
          barNumber: _bar.text.trim(),
          phone: _phone.text.trim(),
          files: multipart,
        );
    if (!mounted) return;
    setState(() => _loading = false);

    if (error == null) {
      Navigator.pushReplacementNamed(context, AppRoutes.shell);
    } else {
      AppFeedback.error(context, error);
    }
  }

  @override
  Widget build(BuildContext context) {
    return CourtAuthScaffold(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          IconButton(
            onPressed: () => Navigator.pop(context),
            icon: const Icon(Icons.arrow_back, color: Colors.white),
          ),
          Text('Lawyer registration', style: AppText.displayBold(context)),
          const SizedBox(height: 8),
          Text(
            'Accounts require approval before filing cases.',
            style: AppText.smallMuted(context),
          ),
          const SizedBox(height: 16),
          CourtAuthPanel(
            child: Form(
              key: _formKey,
              child: Column(
                children: [
                  TextFormField(
                    controller: _name,
                    textCapitalization: TextCapitalization.words,
                    inputFormatters: AppValidators.nameFormatters,
                    decoration: const InputDecoration(labelText: 'Full name'),
                    validator: (v) =>
                        AppValidators.name(v, label: 'Full name'),
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _email,
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(labelText: 'Email'),
                    validator: AppValidators.email,
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _bar,
                    decoration: const InputDecoration(labelText: 'Bar number'),
                    validator: AppValidators.barNumber,
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _phone,
                    keyboardType: TextInputType.phone,
                    inputFormatters: AppValidators.phoneFormatters,
                    decoration:
                        const InputDecoration(labelText: 'Phone (optional)'),
                    validator: (v) => AppValidators.phone(v, required: false),
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _password,
                    obscureText: !_showPass,
                    decoration: InputDecoration(
                      labelText: 'Password',
                      suffixIcon: IconButton(
                        onPressed: () => setState(() => _showPass = !_showPass),
                        icon: Icon(
                          _showPass
                              ? Icons.visibility_off_outlined
                              : Icons.visibility_outlined,
                        ),
                      ),
                    ),
                    validator: AppValidators.password,
                  ),
                  const SizedBox(height: 12),
                  OutlinedButton.icon(
                    onPressed: _pickFiles,
                    icon: const Icon(Icons.attach_file),
                    label: Text(
                      _files.isEmpty
                          ? 'Verification files (optional)'
                          : '${_files.length} file(s) selected',
                    ),
                  ),
                  const SizedBox(height: 18),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      onPressed: _loading ? null : _submit,
                      child: Text(_loading ? 'Submitting…' : 'Register'),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
