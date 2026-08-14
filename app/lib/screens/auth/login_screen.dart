import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/app_routes.dart';
import '../../core/app_validators.dart';
import '../../providers/auth_provider.dart';
import '../../shared/shared.dart';
import '../../widgets/court_auth_scaffold.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailController = TextEditingController();
  final _passController = TextEditingController();
  bool _isLoading = false;
  bool _isPasswordVisible = false;

  @override
  void dispose() {
    _emailController.dispose();
    _passController.dispose();
    super.dispose();
  }

  Future<void> _handleLogin() async {
    final email = _emailController.text.trim();
    final password = _passController.text;

    final local = AppValidators.first([
      AppValidators.email(email),
      AppValidators.password(password),
    ]);
    if (local != null) {
      AppFeedback.error(context, local);
      return;
    }

    setState(() => _isLoading = true);
    final error = await context.read<AuthProvider>().login(email, password);
    if (!mounted) return;
    setState(() => _isLoading = false);

    if (error == null) {
      final auth = context.read<AuthProvider>();
      Navigator.pushReplacementNamed(context, auth.homeRoute);
    } else {
      AppFeedback.error(context, error);
    }
  }

  @override
  Widget build(BuildContext context) {
    return CourtAuthScaffold(
      footerHint: 'Citizen, lawyer, and police accounts',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Sign in', style: AppText.displayBold(context)),
          const SizedBox(height: 8),
          Text(
            'Use your court platform account.',
            style: AppText.smallMuted(context).copyWith(fontSize: 14, height: 1.4),
          ),
          const SizedBox(height: 24),
          CourtAuthPanel(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                TextField(
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  textInputAction: TextInputAction.next,
                  decoration: const InputDecoration(
                    labelText: 'Email',
                    prefixIcon: Icon(Icons.mail_outline),
                  ),
                ),
                const SizedBox(height: 14),
                TextField(
                  controller: _passController,
                  obscureText: !_isPasswordVisible,
                  textInputAction: TextInputAction.done,
                  onSubmitted: (_) => _handleLogin(),
                  decoration: InputDecoration(
                    labelText: 'Password',
                    prefixIcon: const Icon(Icons.lock_outline),
                    suffixIcon: IconButton(
                      onPressed: () => setState(
                        () => _isPasswordVisible = !_isPasswordVisible,
                      ),
                      icon: Icon(
                        _isPasswordVisible
                            ? Icons.visibility_off_outlined
                            : Icons.visibility_outlined,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                FilledButton(
                  onPressed: _isLoading ? null : _handleLogin,
                  child: Text(_isLoading ? 'Signing in…' : 'Sign in'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          TextButton(
            onPressed: () =>
                Navigator.pushNamed(context, AppRoutes.registerCitizen),
            child: const Text('Create citizen account'),
          ),
          TextButton(
            onPressed: () =>
                Navigator.pushNamed(context, AppRoutes.registerLawyer),
            child: const Text('Register as lawyer'),
          ),
        ],
      ),
    );
  }
}
