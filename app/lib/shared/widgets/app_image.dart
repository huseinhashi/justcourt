import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';

import '../theme/app_shapes.dart';

/// Network/asset image. Host app may set [urlOf] (e.g. API relative → absolute).
class AppImage extends StatelessWidget {
  /// Resolves a stored path to a loadable URL. Default: passthrough / empty.
  static String Function(String? path) urlOf = (path) {
    if (path == null || path.trim().isEmpty) return '';
    final p = path.trim();
    if (p.startsWith('http://') || p.startsWith('https://')) return p;
    return p;
  };

  /// Extra headers for network fetches (e.g. a host cookie). Ignored on web.
  static Map<String, String> Function() headersOf = () => const {};

  final String? image;
  final double? width;
  final double? height;
  final BoxFit fit;
  final BorderRadius? borderRadius;

  const AppImage({
    super.key,
    required this.image,
    this.width,
    this.height,
    this.fit = BoxFit.cover,
    this.borderRadius,
  });

  Widget _logo(BuildContext context) => Image.asset(
        AppShapes.of(context).logo,
        width: width,
        height: height,
        fit: fit,
      );

  /// Browsers fetch image bytes under the same-origin policy, so an image host
  /// without CORS headers fails. Falling back to an `<img>` element bypasses it.
  Widget _webImage(BuildContext context, String url) => Image.network(
        url,
        width: width,
        height: height,
        fit: fit,
        webHtmlElementStrategy: WebHtmlElementStrategy.fallback,
        loadingBuilder: (context, child, progress) => progress == null
            ? child
            : _ImagePlaceholder(width: width, height: height),
        errorBuilder: (context, _, _) => _logo(context),
      );

  Widget _cachedImage(BuildContext context, String url) => CachedNetworkImage(
        imageUrl: url,
        httpHeaders: headersOf(),
        width: width,
        height: height,
        fit: fit,
        placeholder: (context, _) => _ImagePlaceholder(
          width: width,
          height: height,
        ),
        errorWidget: (context, _, _) => _logo(context),
      );

  @override
  Widget build(BuildContext context) {
    final url = urlOf(image);

    final Widget child = url.isEmpty
        ? _logo(context)
        : kIsWeb
            ? _webImage(context, url)
            : _cachedImage(context, url);

    if (borderRadius == null) return child;
    return ClipRRect(borderRadius: borderRadius!, child: child);
  }
}

class _ImagePlaceholder extends StatelessWidget {
  final double? width;
  final double? height;

  const _ImagePlaceholder({this.width, this.height});

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Container(
      width: width,
      height: height,
      color: scheme.surfaceContainerHighest.withValues(alpha: 0.4),
      child: Center(
        child: SizedBox(
          width: 18,
          height: 18,
          child: CircularProgressIndicator(
            strokeWidth: 2,
            color: scheme.onSurfaceVariant.withValues(alpha: 0.6),
          ),
        ),
      ),
    );
  }
}

/// Rounded profile photo built on [AppImage].
class AppAvatar extends StatelessWidget {
  final String? imageUrl;
  final double size;
  final double borderRadius;

  const AppAvatar({
    super.key,
    this.imageUrl,
    this.size = 50,
    this.borderRadius = 14,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(borderRadius),
        boxShadow: AppShapes.of(context).shadow,
      ),
      child: AppImage(
        image: imageUrl,
        width: size,
        height: size,
        borderRadius: BorderRadius.circular(borderRadius),
      ),
    );
  }
}
