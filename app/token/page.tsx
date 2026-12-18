import type { Metadata } from "next";
import ServiceSwitcher from "./ServiceSwitcher";

export const metadata: Metadata = { title: "Token" };

export default function TokenPage() {
  return (
    <main className="min-h-dvh [&_button:active:not(:disabled)]:brightness-90 motion-safe:[&_button:active:not(:disabled)]:translate-y-px bg-[#f6faf8] px-4 py-10 text-[#142820] sm:px-8 sm:py-16 lg:has-[[data-reset-results]]:px-4 lg:has-[[data-reset-results]]:py-3">
      <section className="group mx-auto max-w-xl lg:has-[[data-reset-results]]:max-w-none">
        <ServiceSwitcher />
      </section>
    </main>
  );
}
