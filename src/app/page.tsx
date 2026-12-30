import { BookNestLogo } from "@/components/brand/booknest-logo";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10 sm:px-10">
      <div className="w-full max-w-5xl bg-secondary p-2 sm:p-3">
        <div className="flex min-h-96 flex-col items-center justify-center border border-accent bg-primary px-4 py-16 text-center text-background sm:min-h-[30rem]">
          <div aria-hidden="true" className="mb-7 h-px w-12 bg-accent" />
          <h1>
            <BookNestLogo
              variant="gold"
              size="lg"
              className="flex-wrap justify-center"
            />
          </h1>
          <p className="mt-6 text-sm leading-relaxed sm:text-base">
            International hotel booking
          </p>
        </div>
      </div>
    </main>
  );
}
