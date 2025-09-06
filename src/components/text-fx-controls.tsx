'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import type { TextFxState } from './text-overlay';
import { Slider } from './ui/slider';
import { cn } from '@/lib/utils';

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

const VJ_COLORS = [
    '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF',
    '#00FFFF', '#FFA500', '#8A2BE2', '#32CD32', '#FF1493', '#1E90FF'
];


export function TextFxControls({ state, onStateChange }: TextFxControlsProps) {
    
  const handleUpdate = <K extends keyof TextFxState>(key: K, value: TextFxState[K]) => {
    onStateChange({ ...state, [key]: value });
  };
  
  const handleColorSelect = (color: string) => {
    onStateChange({ ...state, color, isKnockout: false });
  }

  const handleKnockoutToggle = (isKnockout: boolean) => {
    onStateChange({ ...state, isKnockout, color: '#FFFFFF' });
  }

  return (
    <div className="grid gap-4 pt-2">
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
            onValueChange={(v) => handleUpdate('fontSize', v[0])}
            min={12}
            max={200}
            step={1}
          />
      </div>
      
      <div className="grid w-full items-center gap-1.5">
        <Label className={cn("text-xs", state.isKnockout && "opacity-50")}>Color</Label>
        <div className={cn("grid grid-cols-6 gap-2", state.isKnockout && "pointer-events-none opacity-50")}>
            {VJ_COLORS.map(color => (
                <button
                    key={color}
                    onClick={() => handleColorSelect(color)}
                    className={cn(
                        "w-full h-6 rounded border border-input focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                        state.color === color && !state.isKnockout && "ring-2 ring-ring ring-offset-2"
                    )}
                    style={{ backgroundColor: color }}
                    aria-label={`Select color ${color}`}
                    disabled={state.isKnockout}
                />
            ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
          <Label htmlFor="knockout-switch" className="text-sm">Knockout</Label>
          <Switch 
            id="knockout-switch"
            checked={state.isKnockout}
            onCheckedChange={handleKnockoutToggle}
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
