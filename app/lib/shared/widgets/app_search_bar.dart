import 'package:flutter/material.dart';

import '../responsive/app_responsive.dart';
import '../theme/app_shapes.dart';

/// Desktop: always-visible search field.
/// Phone: icon that expands into a field (or stays expanded when [forceExpanded]).
class AppSearchBar extends StatefulWidget {
  final TextEditingController? controller;
  final String hintText;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;
  final bool forceExpanded;

  const AppSearchBar({
    super.key,
    this.controller,
    this.hintText = 'Search…',
    this.onChanged,
    this.onSubmitted,
    this.forceExpanded = false,
  });

  @override
  State<AppSearchBar> createState() => _AppSearchBarState();
}

class _AppSearchBarState extends State<AppSearchBar> {
  late final TextEditingController _controller;
  late final bool _ownsController;
  bool _expanded = false;
  final _focus = FocusNode();

  @override
  void initState() {
    super.initState();
    _ownsController = widget.controller == null;
    _controller = widget.controller ?? TextEditingController();
    _expanded = widget.forceExpanded || _controller.text.isNotEmpty;
    _controller.addListener(_onText);
  }

  void _onText() {
    if (mounted) setState(() {});
  }

  @override
  void didUpdateWidget(covariant AppSearchBar oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.forceExpanded) _expanded = true;
  }

  @override
  void dispose() {
    _controller.removeListener(_onText);
    _focus.dispose();
    if (_ownsController) _controller.dispose();
    super.dispose();
  }

  void _expand() {
    setState(() => _expanded = true);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _focus.requestFocus();
    });
  }

  void _collapseIfEmpty() {
    if (_controller.text.trim().isEmpty && !widget.forceExpanded) {
      setState(() => _expanded = false);
    }
  }

  Widget _field() {
    return TextField(
      controller: _controller,
      focusNode: _focus,
      onChanged: widget.onChanged,
      onSubmitted: widget.onSubmitted,
      onTapOutside: (_) => _collapseIfEmpty(),
      decoration: InputDecoration(
        hintText: widget.hintText,
        prefixIcon: const Icon(Icons.search),
        suffixIcon: _controller.text.isEmpty
            ? null
            : IconButton(
                icon: const Icon(Icons.clear),
                onPressed: () {
                  _controller.clear();
                  widget.onChanged?.call('');
                  setState(() {});
                  _collapseIfEmpty();
                },
              ),
        filled: true,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppShapes.of(context).radiusSmall),
          borderSide: BorderSide.none,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final wide = !AppResponsive.isPhone(context) || widget.forceExpanded;

    if (wide || _expanded) {
      return _field();
    }

    return Align(
      alignment: Alignment.centerRight,
      child: IconButton(
        tooltip: widget.hintText,
        onPressed: _expand,
        icon: const Icon(Icons.search_rounded),
      ),
    );
  }
}
