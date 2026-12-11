import { BottomNav } from "@/components/bottom-nav";
import { getUserId } from "@/lib/supabase/server";
import { logOut } from "@/app/actions";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { supabase, userId } = await getUserId();
  const { data: me } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", userId ?? "")
    .maybeSingle();

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-4">
      <header className="mb-4 flex items-center justify-between text-sm text-slate-500">
        <span>Hi, {me?.full_name?.split(" ")[0] ?? "there"} 👋</span>
        <form action={logOut}>
          <button className="rounded-lg px-2 py-1 font-medium text-slate-600 underline">Log out</button>
        </form>
      </header>
      {children}
      <BottomNav />
    </div>
  );
}
