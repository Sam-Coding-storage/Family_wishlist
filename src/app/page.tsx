import { getProfile } from "@/lib/auth";
import { signOut } from "@/app/(auth)/actions";

export default async function Home() {
  const profile = await getProfile();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold">
          Welcome, {profile?.display_name ?? "friend"}
        </h1>
        {profile?.username && (
          <p className="text-neutral-500">@{profile.username}</p>
        )}
      </div>
      <p className="max-w-sm text-sm text-neutral-500">
        Groups and wishlists are coming next. You&apos;re signed in and your
        profile has been created.
      </p>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium dark:border-neutral-700"
        >
          Sign out
        </button>
      </form>
    </main>
  );
}
