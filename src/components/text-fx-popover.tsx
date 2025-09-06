'use client';

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TextFxControls } from "./text-fx-controls";
import type { TextFxState } from "./text-overlay";

interface TextFxPopoverProps {
    textFxState: TextFxState;
    onTextFxChange: (state: TextFxState) => void;
}

export function TextFxPopover({ textFxState, onTextFxChange }: TextFxPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">TEXT FX</Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Text Effects</h4>
            <p className="text-sm text-muted-foreground">
              Customize the text overlay on your video mix.
            </p>
          </div>
          <TextFxControls state={textFxState} onStateChange={onTextFxChange} />
        </div>
      </PopoverContent>
    </Popover>
  );
}
