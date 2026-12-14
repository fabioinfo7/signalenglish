import { createFileRoute } from '@tanstack/react-router';
import { AuthForm } from '@/features/auth/auth-form';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/')({ head: () => pageHead('Bem-vindo'), component: AuthForm });
