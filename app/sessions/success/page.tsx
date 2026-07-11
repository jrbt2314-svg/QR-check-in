import { Suspense } from "react";
import { SuccessContent } from "./SuccessContent";

export default function SessionSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen px-4 py-10 text-white">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
