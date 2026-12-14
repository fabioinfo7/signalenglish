import { describe, expect, it } from 'vitest';
import { validPreferences } from '@/features/profile/profile-data';

describe('Preferências do perfil', () => {
  it('aceita os limites permitidos de velocidade e meta diária', () => {
    expect(validPreferences(0.5, 5)).toBe(true);
    expect(validPreferences(1.1, 120)).toBe(true);
  });

  it('rejeita velocidade fora do intervalo', () => {
    expect(validPreferences(0.49, 20)).toBe(false);
    expect(validPreferences(1.11, 20)).toBe(false);
    expect(validPreferences(Number.NaN, 20)).toBe(false);
  });

  it('rejeita metas não inteiras ou fora de 5 a 120 minutos', () => {
    expect(validPreferences(0.8, 4)).toBe(false);
    expect(validPreferences(0.8, 121)).toBe(false);
    expect(validPreferences(0.8, 20.5)).toBe(false);
    expect(validPreferences(0.8, Number.POSITIVE_INFINITY)).toBe(false);
  });
});
