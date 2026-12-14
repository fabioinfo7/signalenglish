import { createFileRoute, redirect, Outlet } from '@tanstack/react-router';
import { AppShell } from '@/components/app-shell';
import { profileOptions } from '@/features/profile/profile-data';
import { supabase } from '@/integrations/supabase/client';
export const Route = createFileRoute('/_authenticated')({ ssr: false, beforeLoad: async ({ context, location }) => {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw redirect({ to: '/auth' });
  const profile = await context.queryClient.ensureQueryData(profileOptions(data.user.id));
  if (!profile.onboarding_completed && location.pathname !== '/onboarding') throw redirect({ to: '/onboarding' });
  return { userId: data.user.id, profile };
}, component: ProtectedLayout });

function ProtectedLayout() { return <AppShell><Outlet/></AppShell>; }
