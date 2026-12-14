import { createFileRoute } from '@tanstack/react-router';
import { Settings } from '@/features/profile/settings';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/_authenticated/configuracoes')({ head:()=>pageHead('Configurações'),component:Page });
function Page() { return <Settings account={false}/>; }
