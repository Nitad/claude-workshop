import { describe, test, expect } from 'vitest';
import { getByteLength, containsMention, getNickColor } from '../utils';

describe('getByteLength', () => {
  test('ASCII string', () => expect(getByteLength('hello')).toBe(5));
  test('emoji (4 bytes each)', () => expect(getByteLength('😊')).toBe(4));
  test('at limit', () => expect(getByteLength('x'.repeat(1024))).toBe(1024));
  test('over limit', () => expect(getByteLength('x'.repeat(1025))).toBe(1025));
  test('empty string', () => expect(getByteLength('')).toBe(0));
});

describe('containsMention', () => {
  test('detects own nick', () => expect(containsMention('hello @alice!', 'alice')).toBe(true));
  test('case-sensitive', () => expect(containsMention('hello @Alice', 'alice')).toBe(false));
  test('no mention', () => expect(containsMention('hello world', 'alice')).toBe(false));
  test('partial match not a mention', () => expect(containsMention('@alicex', 'alice')).toBe(false));
  test('mention at end of string', () => expect(containsMention('hi @alice', 'alice')).toBe(true));
  test('nick with regex special chars escaped', () => expect(containsMention('hey @a.b', 'a.b')).toBe(true));
  test('email-like foo@alice is not a mention', () => expect(containsMention('foo@alice', 'alice')).toBe(false));
});

describe('getNickColor', () => {
  test('returns a hex color string', () => {
    expect(getNickColor('alice')).toMatch(/^#[0-9a-f]{6}$/i);
  });

  test('same nick always returns the same color', () => {
    expect(getNickColor('bob')).toBe(getNickColor('bob'));
  });

  test('different nicks return different colors', () => {
    const colors = ['alice', 'bob', 'carol', 'dave', 'eve'].map(getNickColor);
    expect(new Set(colors).size).toBeGreaterThan(1);
  });

  test('empty string does not throw', () => {
    expect(() => getNickColor('')).not.toThrow();
  });
});
