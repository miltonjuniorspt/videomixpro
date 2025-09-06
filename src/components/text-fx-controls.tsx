'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import type { TextFxState } from './text-overlay';
import { Slider } from './ui/slider';

interface TextFxControlsProps {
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


export function TextFxControls({ state, onStateChange }: TextFxControlsProps) {
    
  const handleUpdate = <K extends keyof TextFxState>(key: K, value: TextFxState[K]) => {
    onStateChange({ ...state, [key]: value });
  };

  return (
    <div className="grid gap-3 pt-2">
       <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="text-input" className="text-xs">Text</Label>
          <Input 
            id="text-input" 
            value={state.text}
            onChange={(e) => handleUpdate('text', e.target.value)}
            placeholder="Enter text..."
            className="h-8"
           />
      </div>

      <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="font-select" className="text-xs">Font</Label>
          <Select value={state.font} onValueChange={(v) => handleUpdate('font', v)}>
              <SelectTrigger id="font-select" className="h-8">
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
          <Label htmlFor="font-size-slider" className="text-xs">Size: {state.fontSize}px</Label>
          <Slider 
            id='font-size-slider'
            value={[state.fontSize]}
            onValueValueChange={(v) => handleUpdate('fontSize', v[0])}
            min={12}
            max={200}
            step={1}
          />
      </div>

      <div className="flex items-center justify-between">
          <Label htmlFor="knockout-switch" className="text-sm">Knockout</Label>
          <Switch 
            id="knockout-switch"
            checked={state.isKnockout}
            onCheckedChange={(c) => handleUpdate('isKnockout', c)}
          />
      </div>

       <div className="flex items-center justify-between">
          <Label htmlFor="visible-switch" className="text-sm">Visible</Label>
          <Switch 
            id="visible-switch"
            checked={state.visible}
            onCheckedChange={(c) => handleUpdate('visible', c)}
          />
      </div>
    </div>
  );
}
