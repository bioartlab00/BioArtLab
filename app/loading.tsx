import { CapybaraLoader } from "@/components/ui/CapybaraLoader";

export default function Loading() {
  return (
    <div className="flex items-center justify-center h-[100dvh] w-full">
      <CapybaraLoader />
    </div>
  );
}
