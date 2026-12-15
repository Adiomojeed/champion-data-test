import { FixtureView } from "@/components/fixture/FixtureView";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6">
      <p className="text-sm font-medium tracking-wide text-white/80">{"// 2019 Season"}</p>
      <h1 className="mt-1 mb-6 text-2xl">AFL Fixture</h1>
      <FixtureView />
    </main>
  );
}
