import { createFileRoute } from '@tanstack/react-router';
import { Onboarding } from '@/features/profile/onboarding';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/_authenticated/onboarding')({ head: () => pageHead('Prepare sua jornada'), component: Onboarding });
