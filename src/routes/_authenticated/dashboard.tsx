import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/features/dashboard/dashboard';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/_authenticated/dashboard')({ head: () => pageHead('Início'), component: Dashboard });
