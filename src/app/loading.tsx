import { EmpireLogo } from "@/components/site/header";

export default function Loading() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-6">
      <div
        role="status"
        aria-label="Loading Broomz Helpers"
        className="flex flex-col items-center gap-8"
      >
        <div className="motion-safe:animate-pulse">
          <EmpireLogo className="w-52 sm:w-64" />
        </div>
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="size-2 motion-safe:animate-bounce bg-gold [animation-delay:-0.3s]" />
          <span className="size-2 motion-safe:animate-bounce bg-gold [animation-delay:-0.15s]" />
          <span className="size-2 motion-safe:animate-bounce bg-gold" />
        </div>
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
}
