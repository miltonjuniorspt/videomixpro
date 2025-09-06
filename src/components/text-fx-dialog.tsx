'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import type { TextFxState } from './text-overlay';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

interface TextFxPopoverProps {
  children: React.ReactNode;
  state: TextFxState;
  onStateChange: (newState: TextFxState) => void;
}

const VJ_FONTS = [
    { name: 'Anton', family: "'Anton', sans-serif" },
    { name: 'Bebas Neue', family: "'Bebas Neue', sans-serif" },
    { name: 'Russo One', family: "'Russo One', sans-serif" },
    { name: 'Staatliches', family: "'Staatliches', sans-serif" },
    { name: 'Orbitron', family: "'Orbitron', sans-serif" },
    { name: 'Inter', family: "'Inter', sans-serif" },
];


export function TextFxPopover({ children, state, onStateChange }: TextFxPopoverProps) {
    
  const handleUpdate = <K extends keyof TextFxState>(key: K, value: TextFxState[K]) => {
    onStateChange({ ...state, [key]: value });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
            <div className="space-y-2">
                <h4 className="font-medium leading-none">Text Effects</h4>
                <p className="text-sm text-muted-foreground">
                    Customize the text overlay on your video output.
                </p>
            </div>
            <div className="grid gap-6 py-4">
               <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="text-input">Text</Label>
                  <Input 
                    id="text-input" 
                    value={state.text}
                    onChange={(e) => handleUpdate('text', e.target.value)}
                    placeholder="Enter text..."
                   />
              </div>

              <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="font-select">Font</Label>
                  <Select value={state.font} onValueChange={(v) => handleUpdate('font', v)}>
                      <SelectTrigger id="font-select">
                          <SelectValue placeholder="Select font" />
                      </SelectTrigger>
                      <SelectContent>
                          {VJ_FONTS.map(f => (
                             <SelectItem key={f.name} value={f.name} style={{fontFamily: f.family}}>{f.name}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              </div>
              
              <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="font-size-slider">Font Size: {state.fontSize}px</Label>
                  <Slider 
                    id='font-size-slider'
                    value={[state.fontSize]}
                    onValueChange={(v) => handleUpdate('fontSize', v[0])}
                    min={12}
                    max={200}
                    step={1}
                  />
              </div>

              <div className="flex items-center justify-between">
                  <Label htmlFor="knockout-switch">Video Knockout Effect</Label>
                  <Switch 
                    id="knockout-switch"
                    checked={state.isKnockout}
                    onCheckedChange={(c) => handleUpdate('isKnockout', c)}
                  />
              </div>

               <div className="flex items-center justify-between">
                  <Label htmlFor="visible-switch">Show Text</Label>
                  <Switch 
                    id="visible-switch"
                    checked={state.visible}
                    onCheckedChange={(c) => handleUpdate('visible', c)}
                  />
              </div>
            </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
