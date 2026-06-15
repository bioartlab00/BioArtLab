import { CapybaraLoader } from "@/components/ui/CapybaraLoader";

export default function LearnLoading() {
  return (
    <div
      className="flex flex-col items-center justify-center w-full"
      style={{ minHeight: "100dvh", background: "var(--bg-base)" }}
    >
      <CapybaraLoader />
    </div>
  );
}
