"use client";

import { CHAPTER8_VISIBILITY_LABELS } from "@/lib/labels";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Chapter8VisibilityToggleProps = {
  included: boolean;
  onChange: (included: boolean) => void;
};

export function Chapter8VisibilityToggle({
  included,
  onChange,
}: Chapter8VisibilityToggleProps) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span
        id="chapter8-visibility-label"
        className="text-xs text-muted-foreground"
      >
        {CHAPTER8_VISIBILITY_LABELS.control}
      </span>
      <ToggleGroup
        aria-labelledby="chapter8-visibility-label"
        value={[included ? "show" : "hide"]}
        onValueChange={(next) => {
          const selected = next[0];
          if (selected === "show") onChange(true);
          if (selected === "hide") onChange(false);
        }}
        variant="outline"
        size="sm"
        spacing={0}
      >
        <ToggleGroupItem
          value="show"
          aria-label={CHAPTER8_VISIBILITY_LABELS.show}
        >
          {CHAPTER8_VISIBILITY_LABELS.show}
        </ToggleGroupItem>
        <ToggleGroupItem
          value="hide"
          aria-label={CHAPTER8_VISIBILITY_LABELS.hide}
        >
          {CHAPTER8_VISIBILITY_LABELS.hide}
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
