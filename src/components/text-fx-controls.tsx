'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import type { TextFxState } from './text-overlay';
import { Slider } from './ui/slider';
import { Button } from './ui/button';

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
  const [draftState, setDraftState] = useState<TextFxState>(state);

  useEffect(() => {
    setDraftState(state);
  }, [state]);
    
  const handleUpdate = <K extends keyof TextFxState>(key: K, value: TextFxState[K]) => {
    setDraftState({ ...draftState, [key]: value });
  };

  const handleApply = () => {
    onStateChange(draftState);
  };

  const handleCancel = () => {
    setDraftState(state);
  };

  const isChanged = JSON.stringify(state) !== JSON.stringify(draftState);

  return (
    <div className="grid gap-3 pt-2">
       <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="text-input" className="text-xs">Text</Label>
          <Input 
            id="text-input" 
            value={draftState.text}
            onChange={(e) => handleUpdate('text', e.target.value)}
            placeholder="Enter text..."
            className="h-8"
           />
      </div>

      <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="font-select" className="text-xs">Font</Label>
          <Select value={draftState.font} onValueChange={(v) => handleUpdate('font', v)}>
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
          <Label htmlFor="font-size-slider" className="text-xs">Size: {draftState.fontSize}px</Label>
          <Slider 
            id='font-size-slider'
            value={[draftState.fontSize]}
            onValueChange={(v) => handleUpdate('fontSize', v[0])}
            min={12}
            max={200}
            step={1}
          />
      </div>

      <div className="flex items-center justify-between">
          <Label htmlFor="knockout-switch" className="text-sm">Knockout</Label>
          <Switch 
            id="knockout-switch"
            checked={draftState.isKnockout}
            onCheckedChange={(c) => handleUpdate('isKnockout', c)}
          />
      </div>

       <div className="flex items-center justify-between">
          <Label htmlFor="visible-switch" className="text-sm">Visible</Label>
          <Switch 
            id="visible-switch"
            checked={draftState.visible}
            onCheckedChange={(c) => handleUpdate('visible', c)}
          />
      </div>

      <div className="flex justify-end gap-2 mt-2">
        <Button variant="ghost" size="sm" onClick={handleCancel} disabled={!isChanged}>
          Cancel
        </Button>
        <Button size="sm" onClick={handleApply} disabled={!isChanged}>
          Apply
        </Button>
      </div>
    </div>
  );
}
