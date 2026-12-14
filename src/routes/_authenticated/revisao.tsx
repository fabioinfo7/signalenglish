import { createFileRoute } from '@tanstack/react-router';
import { ComingSoon } from '@/features/dashboard/coming-soon';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/_authenticated/revisao')({ head: () => pageHead('Sua revisão'), component: Page });
function Page() { return <ComingSoon title="Sua revisão"/>; }
