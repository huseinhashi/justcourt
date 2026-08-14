import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../providers/appointments_provider.dart';
import '../../providers/auth_provider.dart';
import '../../providers/courts_provider.dart';
import '../../shared/shared.dart';
import '../../widgets/court_page_shell.dart';

class RequestServiceScreen extends StatefulWidget {
  const RequestServiceScreen({super.key});

  @override
  State<RequestServiceScreen> createState() => _RequestServiceScreenState();
}

class _RequestServiceScreenState extends State<RequestServiceScreen> {
  final _formKey = GlobalKey<FormState>();
  final _notes = TextEditingController();
  final _phone = TextEditingController();
  int? _courtId;
  int? _serviceId;
  DateTime? _date;
  String? _time;
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<CourtsProvider>().load();
      final phone = context.read<AuthProvider>().user?.phone;
      if (phone != null && phone.isNotEmpty) _phone.text = phone;
    });
  }

  @override
  void dispose() {
    _notes.dispose();
    _phone.dispose();
    super.dispose();
  }

  String _dateStr(DateTime d) =>
      '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

  Future<void> _onCourtChanged(int? id) async {
    setState(() {
      _courtId = id;
      _serviceId = null;
      _date = null;
      _time = null;
    });
    context.read<AppointmentsProvider>().clearSlots();
    if (id != null) {
      await context.read<AppointmentsProvider>().loadServices(id);
    }
  }

  Future<void> _pickDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: DateTime.now(),
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 90)),
    );
    if (picked == null || !mounted) return;
    setState(() {
      _date = picked;
      _time = null;
    });
    if (_courtId != null && _serviceId != null) {
      await context.read<AppointmentsProvider>().loadSlots(
            courtId: _courtId!,
            date: _dateStr(picked),
            serviceId: _serviceId!,
          );
    }
  }

  Future<void> _onServiceChanged(int? id) async {
    setState(() {
      _serviceId = id;
      _time = null;
    });
    if (_courtId != null && _date != null && id != null) {
      await context.read<AppointmentsProvider>().loadSlots(
            courtId: _courtId!,
            date: _dateStr(_date!),
            serviceId: id,
          );
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (_courtId == null) {
      AppFeedback.error(context, 'Select a court first');
      return;
    }
    if (_serviceId == null) {
      AppFeedback.error(context, 'Select a service');
      return;
    }
    if (_date == null || _time == null) {
      AppFeedback.error(context, 'Select a date and time slot');
      return;
    }

    setState(() => _loading = true);
    final err = await context.read<AppointmentsProvider>().checkout(
          courtId: _courtId!,
          serviceId: _serviceId!,
          date: _dateStr(_date!),
          time: _time!,
          phone: _phone.text.trim(),
          notes: _notes.text.trim(),
        );
    if (!mounted) return;
    setState(() => _loading = false);

    if (err != null) {
      AppFeedback.error(context, err);
    } else {
      AppFeedback.success(context, 'Paid and booked');
      setState(() {
        _courtId = null;
        _serviceId = null;
        _date = null;
        _time = null;
        _notes.clear();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final courts = context.watch<CourtsProvider>();
    final appts = context.watch<AppointmentsProvider>();
    CourtServiceItem? selected;
    for (final s in appts.services) {
      if (s.id == _serviceId) selected = s;
    }

    return CourtPageShell(
      title: 'Request service',
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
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
              onChanged: _onCourtChanged,
              validator: (v) => v == null ? 'Required' : null,
            ),
            const SizedBox(height: 14),
            DropdownButtonFormField<int>(
              // ignore: deprecated_member_use
              value: _serviceId,
              isExpanded: true,
              decoration: const InputDecoration(labelText: 'Service'),
              items: appts.services
                  .map(
                    (s) => DropdownMenuItem(
                      value: s.id,
                      child: Text(
                        '${s.name} — \$${s.price.toStringAsFixed(2)} (${s.durationMin} min)',
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  )
                  .toList(),
              onChanged: _courtId == null ? null : _onServiceChanged,
              validator: (v) => v == null ? 'Required' : null,
            ),
            const SizedBox(height: 14),
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(
                _date == null ? 'Pick a date' : _dateStr(_date!),
              ),
              trailing: const Icon(Icons.calendar_today_outlined),
              onTap: _courtId == null || _serviceId == null ? null : _pickDate,
            ),
            const SizedBox(height: 8),
            DropdownButtonFormField<String>(
              // ignore: deprecated_member_use
              value: _time,
              isExpanded: true,
              decoration: const InputDecoration(labelText: 'Time slot'),
              items: appts.slots
                  .map((t) => DropdownMenuItem(value: t, child: Text(t)))
                  .toList(),
              onChanged: (v) => setState(() => _time = v),
              validator: (v) => v == null || v.isEmpty ? 'Required' : null,
            ),
            if (_date != null && appts.slots.isEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Text(
                  'No open slots this day. The counter may be full (N bookings per slot).',
                  style: AppText.smallMuted(context),
                ),
              ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _phone,
              keyboardType: TextInputType.phone,
              decoration: const InputDecoration(labelText: 'Waafi phone'),
              validator: (v) =>
                  (v == null || v.trim().length < 7) ? 'Required' : null,
            ),
            if (selected != null) ...[
              const SizedBox(height: 8),
              Text(
                'Pay \$${selected.price.toStringAsFixed(2)} to confirm this booking.',
                style: AppText.smallMuted(context),
              ),
            ],
            const SizedBox(height: 14),
            TextFormField(
              controller: _notes,
              maxLines: 3,
              decoration: const InputDecoration(labelText: 'Notes (optional)'),
            ),
            const SizedBox(height: 20),
            FilledButton(
              onPressed: _loading ? null : _submit,
              child: Text(_loading ? 'Paying…' : 'Pay and book'),
            ),
          ],
        ),
      ),
    );
  }
}
