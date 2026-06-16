export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    // Full screen, no navbar, no sidebar — studio is isolated
    <div className="fixed inset-0 flex flex-col overflow-hidden">
      {children}
    </div>
  );
}
