import { ConditionalShell } from "@/components/ui/ConditionalShell";
import { Footer } from "@/components/ui/Footer";
import { SupabaseDataInitializer } from "@/components/dashboard/SupabaseDataInitializer";

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SupabaseDataInitializer />
      {children}
      <ConditionalShell>
        <Footer />
      </ConditionalShell>
    </>
  );
}
