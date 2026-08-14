import 'package:flutter_test/flutter_test.dart';

import 'package:app/core/enums.dart';

void main() {
  test('app roles allow citizen lawyer police only', () {
    expect(isAppRole('citizen'), isTrue);
    expect(isAppRole('lawyer'), isTrue);
    expect(isAppRole('police'), isTrue);
    expect(isAppRole('super_admin'), isFalse);
    expect(isAppRole('judge'), isFalse);
  });
}
