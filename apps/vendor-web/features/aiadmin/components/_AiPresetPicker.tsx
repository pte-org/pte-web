import type { ReactElement } from "react";
import { Button } from "@pte/ui";
import { AI_PROVIDER_PRESETS, type AiProviderPreset } from "../aiProviderPresets";
import type { AiConfigCopy } from "../aiConfigConstants";

interface AiPresetPickerProps {
  copy: AiConfigCopy;
  onPick: (preset: AiProviderPreset) => void;
}

/** The first step of adding a provider: the admin picks the service by name instead of typing an address. */
export const AiPresetPicker = ({ copy, onPick }: AiPresetPickerProps): ReactElement => (
  <div className="space-y-3">
    <p className="text-sm text-[var(--ink-secondary)]">{copy.PICK_PROVIDER_HINT}</p>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {AI_PROVIDER_PRESETS.map((preset) => (
        <Button key={preset.id} variant="secondary" onClick={() => onPick(preset)}>
          {preset.id === "custom" ? copy.PRESET_custom : preset.label}
        </Button>
      ))}
    </div>
    <p className="text-xs text-[var(--ink-muted)]">{copy.PRESET_custom_HINT}</p>
  </div>
);
