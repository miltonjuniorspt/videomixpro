'use client';

import { cn } from "@/lib/utils";

export interface TextFxState {
    text: string;
    font: string;
    fontSize: number;
    isKnockout: boolean;
    visible: boolean;
    position: { x: number, y: number };
}

interface TextOverlayProps {
    state: TextFxState;
}

const FONT_FAMILY_MAP: Record<string, string> = {
    'Anton': "'Anton', sans-serif",
    'Bebas Neue': "'Bebas Neue', sans-serif",
    'Russo One': "'Russo One', sans-serif",
    'Staatliches': "'Staatliches', sans-serif",
    'Orbitron': "'Orbitron', sans-serif",
    'Inter': "'Inter', sans-serif",
};

export function TextOverlay({ state }: TextOverlayProps) {
    if (!state.visible) {
        return null;
    }

    const textStyles: React.CSSProperties = {
        fontFamily: FONT_FAMILY_MAP[state.font] || 'sans-serif',
        fontSize: `${state.fontSize}px`,
        top: `${state.position.y}%`,
        left: `${state.position.x}%`,
        transform: 'translate(-50%, -50%)',
    };

    return (
         <div 
            className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center overflow-hidden"
         >
            <div
                style={textStyles}
                className={cn(
                    "absolute font-bold uppercase text-center w-full break-words",
                    state.isKnockout ? 'text-transparent bg-clip-text' : 'text-white'
                )}
                // This is a trick: the background is the video behind this overlay.
                // It works because the parent of TextOverlay is the video output div.
                // The video output has overflow:hidden so this div gets clipped by it.
                // We set the background of this div to be fixed, so it picks up whatever is "behind" it at its position on the screen.
                // This creates the knockout effect.
                style={{
                    ...textStyles,
                    backgroundAttachment: 'fixed',
                    backgroundSize: 'cover',
                    WebkitBackgroundClip: state.isKnockout ? 'text' : undefined,
                    backgroundClip: state.isKnockout ? 'text' : undefined,
                }}
            >
                {state.text}
            </div>
        </div>
    );
}
