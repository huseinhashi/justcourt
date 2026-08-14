import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/app_validators.dart';
import '../../core/logout_helper.dart';
import '../../providers/auth_provider.dart';
import '../../shared/shared.dart';
import '../../widgets/court_page_shell.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _formKey = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _email = TextEditingController();
  final _phone = TextEditingController();
  bool _loading = false;
  bool _hydrated = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_hydrated) return;
    final user = context.read<AuthProvider>().user;
    if (user != null) {
      _name.text = user.fullName;
      _email.text = user.email;
      _phone.text = user.phone ?? '';
      _hydrated = true;
    }
  }

  @override
  void dispose() {
    _name.dispose();
    _email.dispose();
    _phone.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _loading = true);
    final err = await context.read<AuthProvider>().updateProfile(
          fullName: _name.text.trim(),
          email: _email.text.trim(),
          phone: _phone.text.trim(),
        );
    if (!mounted) return;
    setState(() => _loading = false);
    if (err != null) {
      AppFeedback.error(context, err);
    } else {
      AppFeedback.success(context, 'Profile updated');
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final user = auth.user;

    return CourtPageShell(
      title: 'Profile',
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (user != null) ...[
              Text(
                user.role.replaceAll('_', ' '),
                style: AppText.smallMuted(context),
              ),
              if (user.courtName != null && user.courtName!.isNotEmpty) ...[
                const SizedBox(height: 4),
                Text('Court: ${user.courtName}',
                    style: AppText.smallMuted(context)),
              ],
              if (user.stationName != null && user.stationName!.isNotEmpty) ...[
                const SizedBox(height: 4),
                Text('Station: ${user.stationName}',
                    style: AppText.smallMuted(context)),
              ],
              if (auth.isLawyer) ...[
                const SizedBox(height: 4),
                Text(
                  'Approval: ${user.approvalStatus ?? 'pending'}',
                  style: AppText.smallMuted(context),
                ),
                if (user.barNumber != null)
                  Text('Bar: ${user.barNumber}',
                      style: AppText.smallMuted(context)),
              ],
              const SizedBox(height: 16),
            ],
            TextFormField(
              controller: _name,
              textCapitalization: TextCapitalization.words,
              inputFormatters: AppValidators.nameFormatters,
              decoration: const InputDecoration(labelText: 'Full name'),
              validator: (v) => AppValidators.name(v, label: 'Full name'),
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
              controller: _phone,
              keyboardType: TextInputType.phone,
              inputFormatters: AppValidators.phoneFormatters,
              decoration: const InputDecoration(labelText: 'Phone'),
              validator: (v) => AppValidators.phone(v, required: false),
            ),
            const SizedBox(height: 20),
            FilledButton(
              onPressed: _loading ? null : _save,
              child: Text(_loading ? 'Saving…' : 'Save changes'),
            ),
            const SizedBox(height: 12),
            OutlinedButton(
              onPressed: () => LogoutHelper.logout(context),
              child: const Text('Sign out'),
            ),
          ],
        ),
      ),
    );
  }
}
