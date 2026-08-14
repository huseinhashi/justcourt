import 'package:flutter/material.dart';

import 'app_appbar.dart';

class AppHeaderScrollView extends StatefulWidget {
  final VoidCallback? onMenu;
  final VoidCallback? onOpenProfile;
  final bool showAppActions;
  final IconData leadingIcon;
  final double fillThreshold;
  final List<Widget> slivers;

  const AppHeaderScrollView({
    super.key,
    this.onMenu,
    this.onOpenProfile,
    this.showAppActions = true,
    this.leadingIcon = Icons.menu_rounded,
    this.fillThreshold = 8,
    required this.slivers,
  });

  @override
  State<AppHeaderScrollView> createState() => _AppHeaderScrollViewState();
}

class _AppHeaderScrollViewState extends State<AppHeaderScrollView> {
  late final ScrollController _c;
  bool _filled = false;

  @override
  void initState() {
    super.initState();
    _c = ScrollController();
    _c.addListener(_onScroll);
  }

  void _onScroll() {
    final next = _c.hasClients && _c.offset > widget.fillThreshold;
    if (next != _filled) setState(() => _filled = next);
  }

  @override
  void dispose() {
    _c.removeListener(_onScroll);
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    final headerH = top + kToolbarHeight;

    return Stack(
      children: [
        CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          controller: _c,
          slivers: [
            SliverPadding(
              padding: EdgeInsets.only(top: headerH),
              sliver: SliverMainAxisGroup(slivers: widget.slivers),
            ),
          ],
        ),
        Positioned(
          left: 0,
          right: 0,
          top: 0,
          child: AppAppBar(
            filled: _filled,
            onMenu: widget.onMenu,
            onOpenProfile: widget.onOpenProfile,
            showAppActions: widget.showAppActions,
            leadingIcon: widget.leadingIcon,
          ),
        ),
      ],
    );
  }
}
