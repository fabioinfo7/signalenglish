import { createFileRoute } from '@tanstack/react-router';
import { ComingSoon } from '@/features/dashboard/coming-soon';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/_authenticated/treinar')({ head: () => pageHead('Hora de treinar'), component: Page });
function Page() { return <ComingSoon title="Hora de treinar"/>; }
