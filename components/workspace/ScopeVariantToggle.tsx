"use client";

import { type ScopeVariant } from "@/lib/schema";
import { SCOPE_VARIANT_LABELS } from "@/lib/labels";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type ScopeVariantToggleProps = {
  value: ScopeVariant;
  onChange: (variant: ScopeVariant) => void;
};

export function ScopeVariantToggle({
  value,
  onChange,
}: ScopeVariantToggleProps) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span
        id="scope-variant-label"
        className="text-xs text-muted-foreground"
      >
        {SCOPE_VARIANT_LABELS.control}
      </span>
      <ToggleGroup
        aria-labelledby="scope-variant-label"
        value={[value]}
        onValueChange={(next) => {
          const selected = next[0];
          if (selected === "3a" || selected === "3b") {
            onChange(selected);
          }
        }}
        variant="outline"
        size="sm"
        spacing={0}
      >
        <ToggleGroupItem value="3a" aria-label={SCOPE_VARIANT_LABELS["3a"]}>
          {SCOPE_VARIANT_LABELS["3a"]}
        </ToggleGroupItem>
        <ToggleGroupItem value="3b" aria-label={SCOPE_VARIANT_LABELS["3b"]}>
          {SCOPE_VARIANT_LABELS["3b"]}
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
