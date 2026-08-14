import 'package:flutter/material.dart';

/// Select from shared enums only — no free-text “Other” option.
class EnumField extends StatelessWidget {
  final String label;
  final List<String> options;
  final String value;
  final ValueChanged<String> onChanged;
  final bool required;
  final String placeholder;

  const EnumField({
    super.key,
    required this.label,
    required this.options,
    required this.value,
    required this.onChanged,
    this.required = false,
    this.placeholder = 'Select...',
  });

  @override
  Widget build(BuildContext context) {
    final known = options.contains(value);
    final selectValue = known ? value : null;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          label,
          style: Theme.of(context).textTheme.labelLarge?.copyWith(
                fontWeight: FontWeight.w600,
              ),
        ),
        const SizedBox(height: 8),
        DropdownButtonFormField<String>(
          // ignore: deprecated_member_use
          value: selectValue,
          isExpanded: true,
          decoration: const InputDecoration(),
          items: [
            DropdownMenuItem(
              value: null,
              child: Text(
                placeholder,
                overflow: TextOverflow.ellipsis,
                maxLines: 1,
              ),
            ),
            ...options.map(
              (o) => DropdownMenuItem(
                value: o,
                child: Text(o, overflow: TextOverflow.ellipsis, maxLines: 1),
              ),
            ),
          ],
          onChanged: (next) => onChanged(next ?? ''),
          validator: required
              ? (v) => (v == null || v.isEmpty) ? 'Required' : null
              : null,
        ),
      ],
    );
  }
}
