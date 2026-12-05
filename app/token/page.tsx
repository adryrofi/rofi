import type { Metadata } from "next";
import TokenForm from "./TokenForm";

export const metadata: Metadata = { title: "Token" };

export default function TokenPage() {
  return (
    <main className="min-h-dvh bg-[#f1e8d8] px-4 py-10 text-[#34291e] sm:px-8 sm:py-16 lg:has-[[data-reset-results]]:px-4 lg:has-[[data-reset-results]]:py-3">
      <section className="group mx-auto max-w-xl lg:has-[[data-reset-results]]:max-w-none rounded-3xl border border-[#d8c8af] bg-[#fffaf0] p-6 shadow-sm sm:p-10 lg:has-[[data-reset-results]]:p-4">
        <h1 className="mb-8 font-serif text-5xl font-semibold lg:group-has-[[data-reset-results]]:mb-3 lg:group-has-[[data-reset-results]]:text-3xl">Token</h1>
        <TokenForm />
      </section>
    </main>
  );
}
