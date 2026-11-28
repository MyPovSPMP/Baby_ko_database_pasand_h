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
          className="flex items-center gap-3 rounded-sl border border-sl-border bg-sl-surface px-5 py-4 text-left transition-colors hover:border-sl-primary hover:bg-sl-surface-muted"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sl-primary/10 text-xl">
            {SAMPLE_ICONS[sample.id] ?? "📄"}
          </span>
          <span className="font-medium text-sl-text">{sample.label}</span>
        </button>
      ))}
    </div>
  );
}
