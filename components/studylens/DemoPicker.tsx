import { DEMO_SAMPLES } from "./demoSamples";

interface DemoPickerProps {
  onPick: (sampleId: string) => void;
}

const SAMPLE_ICONS: Record<string, string> = {
  math: "🧮",
  science: "🔬",
  grammar: "📝",
};

export default function DemoPicker({ onPick }: DemoPickerProps) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {DEMO_SAMPLES.map((sample) => (
        <button
          key={sample.id}
          type="button"
          onClick={() => onPick(sample.id)}
          className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-5 py-4 text-left transition-colors hover:border-indigo-400 hover:bg-indigo-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
        >
          <span className="text-2xl">{SAMPLE_ICONS[sample.id] ?? "📄"}</span>
          <span className="font-medium text-zinc-800 dark:text-zinc-200">{sample.label}</span>
        </button>
      ))}
    </div>
  );
}
