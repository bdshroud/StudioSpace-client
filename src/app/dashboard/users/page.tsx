export default function ManageUsersPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Manage Users
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        User accounts and their roles will appear here.
      </p>

      <div className="mt-8 rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Nothing to manage right now.
        </p>
      </div>
    </div>
  );
}
