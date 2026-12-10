import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APP_CODE,
  ZALO_COMMUNITY_GROUP_URL,
  VN_PHONE_FAKE_LIST,
  validateVnZaloPhone,
  sanitizeTiktokHandle,
  makeLocalCommunityLicenseCode,
} from './community-license.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('config constants match pho-co-ba-3d & Zalo community group', () => {
  assert.equal(APP_CODE, 'pho-co-ba-3d');
  assert.equal(ZALO_COMMUNITY_GROUP_URL, 'https://zalo.me/g/gtzkglgazbwa8omcl1xw');
  const src = fs.readFileSync(path.join(__dirname, 'community-license.mjs'), 'utf8');
  assert.equal(src.includes('register_trial'), false, 'Must NEVER call register_trial');
  assert.equal(src.includes('register_free_community'), true);
});

test('accepts valid Vietnamese mobile numbers including +84 format', () => {
  for (const raw of ['0903456789', '0389123456', '+84 988 112 233', '84776543210', '0567891234', '0865432198']) {
    const res = validateVnZaloPhone(raw);
    assert.equal(res.valid, true, `Expected valid for ${raw}`);
    assert.match(res.cleanPhone, /^0[35789]\d{8}$/);
  }
});

test('blocks all 10 fake sequential phone numbers', () => {
  assert.equal(VN_PHONE_FAKE_LIST.size, 10);
  for (const fake of [
    '0912345678',
    '0987654321',
    '0345678901',
    '0901234567',
    '0321654987',
    '0912345679',
    '0312345678',
    '0812345678',
    '0712345678',
    '0512345678',
  ]) {
    const res = validateVnZaloPhone(fake);
    assert.equal(res.valid, false, `Expected blocked for ${fake}`);
  }
});

test('blocks 7+ repeated trailing digits and invalid prefixes/lengths', () => {
  for (const bad of ['0999999999', '0911111111', '0388888888', '0123456789', '0212345678', '091234567', '']) {
    const res = validateVnZaloPhone(bad);
    assert.equal(res.valid, false, `Expected blocked for ${bad}`);
  }
});

test('sanitizes TikTok handle and generates deterministic local license code', () => {
  assert.equal(sanitizeTiktokHandle(' @duong.birken! '), 'duong.birken');
  const code = makeLocalCommunityLicenseCode('0903456789', 'WIN-1234567890ABCDEF');
  assert.match(code, /^FREE-PHOCOB-[A-F0-9]{8}$/);
});
