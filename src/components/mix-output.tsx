'use client';

import { useEffect, useRef } from 'react';
import { Monitor } from 'lucide-react';
import type { VideoTransitionType } from './mixer-controls';
import { cn } from '@/lib/utils';
import { TextOverlay, type TextFxState } from './text-overlay';

interface MixOutputProps {
    stream1: MediaStream | null;
    stream2: MediaStream | null;
    crossfader: number; // 0 (left) to 100 (right)
    transitionType: VideoTransitionType;
    cinemaMode: boolean;
    textFxState: TextFxState;
}

export function MixOutput({ stream1, stream2, crossfader, transitionType, cinemaMode, textFxState }: MixOutputProps) {
    const output1Ref = useRef<HTMLVideoElement>(null);
    const output2Ref = useRef<HTMLVideoElement>(null);
    const ftbRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        const output1 = output1Ref.current;
        if (output1 && stream1) {
            output1.srcObject = stream1;
            output1.play().catch(e => console.error("Error playing mix output 1:", e));
        }
    }, [stream1]);

    useEffect(() => {
        const output2 = output2Ref.current;
        if (output2 && stream2) {
            output2.srcObject = stream2;
            output2.play().catch(e => console.error("Error playing mix output 2:", e));
        }
    }, [stream2]);

    const hasVideo1 = !!stream1;
    const hasVideo2 = !!stream2;

    const getTransitionStyles = () => {
        const progress = crossfader / 100; // 0 to 1
        const easedProgress = 0.5 - 0.5 * Math.cos(progress * Math.PI); // Ease in-out
        
        switch (transitionType) {
            case 'wipe':
                return {
                    style1: {},
                    style2: { clipPath: `inset(0 ${100 * (1 - progress)}% 0 0)` }
                };
            case 'tiktok':
                 return {
                    style1: {},
                    style2: { clipPath: `inset(0 0 ${100 * (1 - progress)}% 0)` }
                };
            case 'slide':
                 return {
                    style1: { transform: `translateX(${-100 * easedProgress}%)` },
                    style2: { transform: `translateX(${100 * (1 - easedProgress)}%)` }
                };
            case 'zoom':
                 return {
                    style1: { transform: `scale(${1 - easedProgress * 0.5})`, opacity: 1 - progress },
                    style2: { transform: `scale(${0.5 + easedProgress * 0.5})`, opacity: progress }
                };
            case 'iris':
                return {
                    style1: {},
                    style2: { clipPath: `circle(${easedProgress * 71}%)` } // 71% is roughly sqrt(0.5^2+0.5^2) to cover the diagonal
                };
            case 'box':
                return {
                    style1: {},
                    style2: { clipPath: `inset(${50 * (1-easedProgress)}% ${50 * (1-easedProgress)}%)` }
                };
            case 'push':
                return {
                    style1: { transform: `translateX(${-100 * progress}%)`},
                    style2: { position: 'absolute', left: `${100 * (1-progress)}%`, width: '100%' }
                };
            case 'flip':
                 return {
                    style1: { transform: `perspective(1000px) rotateX(${progress * 180}deg)`, opacity: 1 - (progress > 0.5 ? 1 : 0) },
                    style2: { transform: `perspective(1000px) rotateX(${(1-progress) * -180}deg)`, opacity: (progress > 0.5 ? 1 : 0) }
                };
            case 'fade-to-black':
                const ftbOpacity = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
                return {
                    style1: { opacity: progress < 0.5 ? 1 : 0 },
                    style2: { opacity: progress >= 0.5 ? 1 : 0 },
                    ftbStyle: { opacity: ftbOpacity, zIndex: 5 },
                };
             case 'glitch':
                const glitchAmount = progress > 0 && progress < 1 ? Math.random() * 15 : 0;
                return {
                    style1: { transform: `skewX(${glitchAmount}deg)`, opacity: 1 - progress },
                    style2: { opacity: progress }
                };
            case 'star-wipe':
                return {
                    style1: {},
                    style2: { clipPath: `polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)`, transform: `scale(${easedProgress * 2})` }
                };
            case 'diamond-wipe':
                return {
                    style1: {},
                    style2: { clipPath: `polygon(50% 0, 100% 50%, 50% 100%, 0 50%)`, transform: `scale(${easedProgress * 2})` }
                };
            case 'circle-wipe':
                 return {
                    style1: {},
                    style2: { clipPath: `circle(${easedProgress * 100}% at 50% 50%)` }
                };
            case 'clock-wipe':
                 return {
                    style1: {},
                    style2: { clipPath: `path('M 50 50 L 50 0 A 50 50 0 ${progress > 0.5 ? 1 : 0} 1 ${50 + 50 * Math.sin(progress * 2 * Math.PI)} ${50 - 50 * Math.cos(progress * 2 * Math.PI)} Z')` }
                };
            case 'checkerboard':
                return { // This is a simplified simulation
                    style1: { opacity: 1 - progress },
                    style2: { opacity: progress, clipPath: `polygon(0 0, 50% 0, 50% 50%, 100% 50%, 100% 100%, 50% 100%, 50% 50%, 0 50%)` }
                };
             case 'venetian-blinds':
                 return {
                    style1: {},
                    style2: { clipPath: `inset(0 0 0 ${100 - (easedProgress * 100)}%)` }
                 };
            case 'bow-tie':
                 return {
                    style1: {},
                    style2: { clipPath: `polygon(0 0, 100% 0, ${50 - easedProgress * 50}% 50%, 100% 100%, 0 100%, ${50 - (1-easedProgress) * 50}% 50%)` }
                 };
            case 'barn-doors':
                return {
                    style1: {},
                    style2: { clipPath: `inset(0 ${50 - easedProgress * 50}% 0 ${50 - easedProgress * 50}%)` }
                };
             case 'pixelate':
                 return {
                     style1: { filter: `blur(${progress * 10}px)`, opacity: 1-progress },
                     style2: { filter: `blur(${(1-progress) * 10}px)`, opacity: progress },
                 };
             case 'swirl':
                 return {
                     style1: { transform: `rotate(${progress * 360}deg) scale(${1-progress})`, opacity: 1-progress },
                     style2: { transform: `rotate(${(1-progress) * -360}deg) scale(${progress})`, opacity: progress },
                 };
             case 'page-peel':
                 return {
                     style1: {},
                     style2: { transformOrigin: '0 100%', transform: `perspective(1000px) rotateY(${progress * -90}deg)`},
                 };
             case 'cube-rotate':
                  return {
                     style1: { transformOrigin: 'right', transform: `perspective(1000px) rotateY(${progress * -90}deg)`, opacity: 1 - (progress > 0.5 ? 1 : 0) },
                     style2: { transformOrigin: 'left', transform: `perspective(1000px) rotateY(${(1-progress) * 90}deg)`, opacity: progress },
                 };
            case 'blend':
            case 'dissolve': // Dissolve is often a synonym for blend/cross-fade
            default:
                const opacity1 = crossfader <= 50 ? 1 : 1 - (crossfader - 50) / 50;
                const opacity2 = crossfader >= 50 ? 1 : crossfader / 50;
                return {
                    style1: { opacity: opacity1 },
                    style2: { opacity: opacity2 }
                };
        }
    }

    const { style1, style2, ftbStyle } = getTransitionStyles();

    return (
        <div className="relative w-full aspect-video bg-card rounded-xl shadow-lg flex items-center justify-center text-muted-foreground border-2 border-primary/50 ring-4 ring-primary/20 overflow-hidden">
            {!hasVideo1 && !hasVideo2 && (
                 <div className="text-center">
                    <Monitor size={48} className="mx-auto text-primary" />
                    <p className="mt-4 font-semibold text-lg text-foreground">Mix Output</p>
                </div>
            )}
            
            {hasVideo1 && (
                <video
                    ref={output1Ref}
                    className={cn("absolute top-0 left-0 w-full h-full object-contain", transitionType !== 'blend' && 'transition-all duration-100')}
                    style={style1}
                    playsInline
                    muted
                />
            )}
            
            {hasVideo2 && (
                 <video
                    ref={output2Ref}
                    className={cn("absolute top-0 left-0 w-full h-full object-contain", transitionType !== 'blend' && 'transition-all duration-100')}
                    style={style2}
                    playsInline
                    muted
                />
            )}
            
            <div ref={ftbRef} className="absolute inset-0 bg-black transition-opacity" style={{...ftbStyle, opacity: ftbStyle?.opacity ?? 0}}></div>

            <TextOverlay state={textFxState} />

            {cinemaMode && (
                <>
                    <div className="absolute top-0 left-0 w-full h-[12%] bg-black pointer-events-none z-10" />
                    <div className="absolute bottom-0 left-0 w-full h-[12%] bg-black pointer-events-none z-10" />
                </>
            )}
        </div>
    );
}
