import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONTACT_NUMBER_MAX_LENGTH,
  PROFILE_PHOTO_MAX_CHARS,
  getSafeAvatarSrc,
  isSafeAvatarUrl,
  isSupportedAvatarFile,
  normalizeContactNumber,
  sanitizeAvatarUrl,
  validateContactNumber,
} from './profileHelpers';

test('isSafeAvatarUrl and sanitizeAvatarUrl strictly accept safe HTTPS or raster base64 URLs', () => {
  assert.equal(isSafeAvatarUrl(''), true);
  assert.equal(isSafeAvatarUrl('https://lh3.googleusercontent.com/a/avatar'), true);
  assert.equal(isSafeAvatarUrl('data:image/jpeg;base64,ABC123+/='), true);
  assert.equal(isSafeAvatarUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeAvatarUrl('data:image/webp;base64,UklGRh4='), true);

  // Disallowed / XSS schemes
  assert.equal(isSafeAvatarUrl('javascript:alert(1)'), false);
  assert.equal(isSafeAvatarUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeAvatarUrl('http://insecure.example.com/a.png'), false);
  assert.equal(isSafeAvatarUrl('data:image/jpeg;base64,' + 'A'.repeat(PROFILE_PHOTO_MAX_CHARS)), false);

  assert.equal(sanitizeAvatarUrl('javascript:alert(1)'), '');
  assert.equal(
    getSafeAvatarSrc('data:image/svg+xml;base64,PHN2Zz4=', 'https://lh3.googleusercontent.com/photo'),
    'https://lh3.googleusercontent.com/photo',
  );
  assert.equal(
    getSafeAvatarSrc('data:image/jpeg;base64,ABCD', 'https://lh3.googleusercontent.com/photo'),
    'data:image/jpeg;base64,ABCD',
  );
});

test('normalizeContactNumber and validateContactNumber clean and validate phone input', () => {
  assert.equal(normalizeContactNumber('  +63   917   123-4567  '), '+63 917 123-4567');
  assert.equal(normalizeContactNumber('1'.repeat(50)).length, CONTACT_NUMBER_MAX_LENGTH);

  assert.equal(validateContactNumber(''), null);
  assert.equal(validateContactNumber('+63 917 123 4567'), null);
  assert.equal(validateContactNumber('(02) 8928-1234'), null);
  assert.notEqual(validateContactNumber('12345'), null);
  assert.notEqual(validateContactNumber('0917-ABC-1234'), null);
  assert.notEqual(validateContactNumber('<script>'), null);
});

test('isSupportedAvatarFile checks allowed image MIME types and size bounds', () => {
  assert.equal(isSupportedAvatarFile({ type: 'image/jpeg', size: 102400 }), true);
  assert.equal(isSupportedAvatarFile({ type: 'image/png', size: 512000 }), true);
  assert.equal(isSupportedAvatarFile({ type: 'image/webp', size: 512000 }), true);
  assert.equal(isSupportedAvatarFile({ type: 'image/svg+xml', size: 1024 }), false);
  assert.equal(isSupportedAvatarFile({ type: 'application/pdf', size: 1024 }), false);
  assert.equal(isSupportedAvatarFile({ type: 'image/jpeg', size: 0 }), false);
  assert.equal(isSupportedAvatarFile({ type: 'image/jpeg', size: 20 * 1024 * 1024 }), false);
});
