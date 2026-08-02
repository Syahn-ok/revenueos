import { LoginForm } from "./login-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;

  return (
    <div className="flex min-h-[100svh] items-center justify-center px-6 py-24">
      <LoginForm error={error} message={message} configured={isSupabaseConfigured} />
    </div>
  );
}
