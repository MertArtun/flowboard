export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="flex flex-col items-center gap-4">
        {/* Spinner */}
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 dark:border-slate-700 border-t-indigo-500" />

        {/* Text */}
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Yükleniyor...
        </p>
      </div>
    </div>
  );
}
