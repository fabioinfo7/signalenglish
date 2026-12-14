import { Link } from '@tanstack/react-router';
import { Compass } from 'lucide-react';
export function ComingSoon({ title }: { title: string }) { return <main className="empty-page"><Compass size={54}/><span className="eyebrow">UM PASSO DE CADA VEZ</span><h1>{title}</h1><p>Este espaço será ativado em uma próxima fase.<br/>Por enquanto, prepare sua experiência nas configurações.</p><Link to="/configuracoes" className="button-link">Abrir configurações</Link><Link to="/dashboard" className="back-link">Voltar ao início</Link></main>; }
