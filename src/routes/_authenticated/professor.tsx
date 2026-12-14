import { createFileRoute } from '@tanstack/react-router';
import { ComingSoon } from '@/features/dashboard/coming-soon';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/_authenticated/professor')({ head: () => pageHead('Seu professor'), component: Page });
function Page() { return <ComingSoon title="Seu professor"/>; }
