export function authError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  if (message.includes('invalid login')) return 'E-mail ou senha incorretos. Confira e tente novamente.';
  if (message.includes('email not confirmed')) return 'Confirme seu e-mail pelo link enviado antes de entrar.';
  if (message.includes('already registered')) return 'Este e-mail já tem uma conta. Tente entrar ou recuperar sua senha.';
  if (message.includes('rate limit') || message.includes('too many')) return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.';
  if (message.includes('password')) return 'Use uma senha com pelo menos 6 caracteres.';
  return 'Não foi possível concluir. Confira sua conexão e tente novamente.';
}
export function isRecoveryHash(hash: string) { return new URLSearchParams(hash.replace(/^#/, '')).get('type') === 'recovery'; }
