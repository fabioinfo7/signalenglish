import { describe, expect, it } from 'vitest';
import { authError, isRecoveryHash } from '@/features/auth/auth-rules';

describe('Regras de autenticação', () => {
  it('apresenta mensagens de acesso em português', () => {
    expect(authError(new Error('Invalid login credentials'))).toContain('E-mail ou senha incorretos');
    expect(authError(new Error('Email not confirmed'))).toContain('Confirme seu e-mail');
    expect(authError(new Error('User already registered'))).toContain('já tem uma conta');
    expect(authError(new Error('Email rate limit exceeded'))).toContain('Aguarde alguns minutos');
  });

  it('identifica apenas links de recuperação de senha', () => {
    expect(isRecoveryHash('#access_token=abc&type=recovery')).toBe(true);
    expect(isRecoveryHash('#access_token=abc&type=signup')).toBe(false);
    expect(isRecoveryHash('')).toBe(false);
  });
});
