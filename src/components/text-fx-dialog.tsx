'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import type { TextFxState } from './text-overlay';
import { Slider } from './ui/slider';

interface TextFxDialogProps {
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


export function TextFxDialog({ children, state, onStateChange }: TextFxDialogProps) {
  const [localState, setLocalState] = useState<TextFxState>(state);

  useEffect(() => {
    setLocalState(state);
  }, [state]);
    
  const handleUpdate = <K extends keyof TextFxState>(key: K, value: TextFxState[K]) => {
    setLocalState({ ...localState, [key]: value });
  };

  const handleApply = () => {
    onStateChange(localState);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Text Effects (FX)</DialogTitle>
          <DialogDescription>
            Add and customize animated text on your video output.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4 max-h-[60vh] overflow-y-auto pr-4">
           <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="text-input">Text</Label>
              <Input 
                id="text-input" 
                value={localState.text}
                onChange={(e) => handleUpdate('text', e.target.value)}
                placeholder="Enter text..."
               />
          </div>

          <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="font-select">Font</Label>
              <Select value={localState.font} onValueChange={(v) => handleUpdate('font', v)}>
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
              <Label htmlFor="font-size-slider">Font Size: {localState.fontSize}px</Label>
              <Slider 
                id='font-size-slider'
                value={[localState.fontSize]}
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
                checked={localState.isKnockout}
                onCheckedChange={(c) => handleUpdate('isKnockout', c)}
              />
          </div>

           <div className="flex items-center justify-between">
              <Label htmlFor="visible-switch">Show Text</Label>
              <Switch 
                id="visible-switch"
                checked={localState.visible}
                onCheckedChange={(c) => handleUpdate('visible', c)}
              />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              Cancelar
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button type="button" onClick={handleApply}>Aplicar</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
