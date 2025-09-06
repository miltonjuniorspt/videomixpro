'use client';

import { cn } from "@/lib/utils";

export interface TextFxState {
    text: string;
    font: string;
    fontSize: number;
    color: string;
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
        color: state.isKnockout ? '#FFFFFF' : state.color,
        top: `${state.position.y}%`,
        left: `${state.position.x}%`,
        transform: 'translate(-50%, -50%)',
    };

    return (
         <div 
            className="absolute inset-0 pointer-events-none z-20"
            style={{
                ...textStyles,
                mixBlendMode: state.isKnockout ? 'difference' : 'normal',
            }}
         >
            <div
                className={cn(
                    "absolute inset-0 font-bold uppercase text-center w-full break-words flex items-center justify-center",
                )}
                style={{
                    textShadow: state.isKnockout ? 'none' : '0px 0px 5px rgba(0,0,0,0.7)',
                    color: state.isKnockout ? '#FFFFFF' : state.color,
                }}
            >
                {state.text}
            </div>
        </div>
    );
}
