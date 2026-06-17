import { ConditionalShell } from "@/components/ui/ConditionalShell";
import { Footer } from "@/components/ui/Footer";

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <ConditionalShell>
        <Footer />
      </ConditionalShell>
    </>
  );
}
