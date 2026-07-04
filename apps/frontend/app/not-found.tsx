import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
      <h2 className="text-2xl font-bold">۴۰۴ — صفحه پیدا نشد</h2>
      <p className="text-muted-foreground">صفحه‌ای که دنبال آن هستید وجود ندارد.</p>
      <Link
        href="/fa"
        className="inline-flex h-10 items-center justify-center rounded-md border border-border px-4 text-sm font-medium hover:bg-muted"
      >
        بازگشت به خانه
      </Link>
    </div>
  );
}
