import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../theme/app_shapes.dart';
import '../widgets/app_image.dart';
import 'app_nav.dart';
import 'app_session_chrome.dart';

/// Drawer â€” secondary destinations (bottom bar owns primary tabs).
class AppDrawer<R extends Enum> extends StatelessWidget {
  final List<NavItem<R>> items;
  final String? selectedId;
  final ValueChanged<String> onSelect;

  const AppDrawer({
    super.key,
    required this.items,
    required this.selectedId,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    final width = math.min(MediaQuery.sizeOf(context).width * 0.82, 320.0);
    return Drawer(
      backgroundColor: Colors.transparent,
      elevation: 0,
      width: width,
      child: Container(
        decoration: BoxDecoration(
          gradient: AppShapes.of(context).primaryGradient,
          borderRadius: const BorderRadius.only(
            topRight: Radius.circular(32),
            bottomRight: Radius.circular(32),
          ),
        ),
        child: Stack(
          children: [
            const Positioned.fill(child: _WavyBackground()),
            SafeArea(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const SizedBox(height: 20),
                  const _ProfileHeader(),
                  const SizedBox(height: 16),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Text(
                      'More',
                      style: TextStyle(
                        color: Colors.white.withValues(alpha: 0.7),
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 0.6,
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Expanded(
                    child: ListView.builder(
                      padding: const EdgeInsets.symmetric(horizontal: 12),
                      itemCount: items.length,
                      itemBuilder: (context, i) {
                        final item = items[i];
                        final active = item.id == selectedId;
                        return _Row(
                          icon: active ? item.selectedIcon : item.icon,
                          label: item.label,
                          isActive: active,
                          onTap: () {
                            Navigator.pop(context);
                            onSelect(item.id);
                          },
                        );
                      },
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _WavyBackground extends StatelessWidget {
  const _WavyBackground();

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      painter: _WavyPainter(
        color1: Colors.white.withValues(alpha: 0.05),
        color2: Theme.of(context).colorScheme.primary.withValues(alpha: 0.3),
      ),
    );
  }
}

class _WavyPainter extends CustomPainter {
  final Color color1;
  final Color color2;

  _WavyPainter({required this.color1, required this.color2});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..style = PaintingStyle.fill;

    final path1 = Path();
    path1.moveTo(0, size.height * 0.3);
    path1.quadraticBezierTo(
      size.width * 0.4,
      size.height * 0.1,
      size.width,
      size.height * 0.25,
    );
    path1.lineTo(size.width, 0);
    path1.lineTo(0, 0);
    path1.close();
    paint.color = color1;
    canvas.drawPath(path1, paint);

    final path2 = Path();
    path2.moveTo(size.width * 0.2, 0);
    path2.cubicTo(
      size.width * 0.5,
      size.height * 0.1,
      size.width * 0.8,
      size.height * 0.2,
      size.width * 1.2,
      size.height * 0.1,
    );
    path2.lineTo(size.width, 0);
    path2.close();
    paint.color = color2;
    canvas.drawPath(path2, paint);

    paint.color = Colors.white.withValues(alpha: 0.1);
    canvas.drawCircle(Offset(size.width * 0.8, size.height * 0.05), 40, paint);
  }

  @override
  bool shouldRepaint(covariant _WavyPainter oldDelegate) =>
      oldDelegate.color1 != color1 || oldDelegate.color2 != color2;
}

class _ProfileHeader extends StatelessWidget {
  const _ProfileHeader();

  @override
  Widget build(BuildContext context) {
    final session = AppSessionChrome.maybeOf(context);

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(3),
            decoration: BoxDecoration(
              color: Colors.white.withValues(alpha: 0.9),
              borderRadius: BorderRadius.circular(20),
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(17),
              child: AppAvatar(
                imageUrl: session?.profileImageUrl,
                size: 72,
                borderRadius: 17,
              ),
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  session?.userName ?? 'Guest',
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  session?.userRoleLabel ?? '',
                  style: TextStyle(
                    color: Colors.white.withValues(alpha: 0.7),
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Row extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  final bool isActive;

  const _Row({
    required this.icon,
    required this.label,
    this.onTap,
    this.isActive = false,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
          decoration: BoxDecoration(
            color: isActive
                ? Colors.white.withValues(alpha: 0.12)
                : Colors.transparent,
            borderRadius: BorderRadius.circular(20),
          ),
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  gradient: isActive ? AppShapes.of(context).brandGradient : null,
                  color: isActive ? null : Colors.white.withValues(alpha: 0.08),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Icon(icon, color: Colors.white, size: 20),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Text(
                  label,
                  style: TextStyle(
                    color: Colors.white.withValues(alpha: isActive ? 1.0 : 0.8),
                    fontSize: 16,
                    fontWeight: isActive ? FontWeight.bold : FontWeight.w500,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
