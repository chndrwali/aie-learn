import Link from "next/link";

/**
 * Layout auth (design.md bagian 5): kolom tunggal maksimal 400px di tengah
 * halaman, tanpa kartu berbayang dan tanpa dekorasi latar. Nama produk
 * sebagai teks di atas form.
 */
export const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-svh flex-col bg-background px-4 py-10">
      <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center">
        <Link
          href="/"
          className="mb-8 flex min-h-11 items-center self-start rounded-md text-base font-semibold tracking-[-0.01em] outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          AIE Learn
        </Link>
        {children}
      </main>
    </div>
  );
};
