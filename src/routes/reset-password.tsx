import { createFileRoute } from '@tanstack/react-router';
import { ResetPassword } from '@/features/auth/reset-password';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/reset-password')({ head:()=>pageHead('Redefinir senha'),component:ResetPassword });
