import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4">
      <div className="text-center">
        {/* Large 404 */}
        <h1 className="text-[8rem] font-extrabold leading-none tracking-tighter bg-gradient-to-br from-indigo-500 to-violet-500 bg-clip-text text-transparent select-none">
          404
        </h1>

        {/* Message */}
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-slate-100">
          Sayfa Bulunamadı
        </h2>
        <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Aradığınız sayfa mevcut değil veya taşınmış olabilir.
        </p>

        {/* Go Home link */}
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-3 text-sm font-medium text-white shadow-md hover:from-indigo-600 hover:to-violet-600 transition-all hover:shadow-lg"
        >
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}
