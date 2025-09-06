'use client';

import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Monitor } from 'lucide-react';
import type { VideoTransitionType } from './mixer-controls';
import { cn } from '@/lib/utils';
import { TextOverlay, type TextFxState } from './text-overlay';
import type { Sample } from './mpc-sampler';

interface MixOutputProps {
    stream1: MediaStream | null;
    stream2: MediaStream | null;
    videoEl1?: HTMLVideoElement | null;
    videoEl2?: HTMLVideoElement | null;
    crossfader: number; // 0 (left) to 100 (right)
    transitionType: VideoTransitionType;
    cinemaMode: boolean;
    textFxState: TextFxState;
    activeSample: Sample | null;
}

const FONT_FAMILY_MAP: Record<string, string> = {
    'Anton': "'Anton', sans-serif",
    'Bebas Neue': "'Bebas Neue', sans-serif",
    'Russo One': "'Russo One', sans-serif",
    'Staatliches': "'Staatliches', sans-serif",
    'Orbitron': "'Orbitron', sans-serif",
    'Inter': "'Inter', sans-serif",
};

export const MixOutput = forwardRef<HTMLCanvasElement, MixOutputProps>(({ 
    stream1, 
    stream2, 
    videoEl1,
    videoEl2,
    crossfader, 
    transitionType, 
    cinemaMode, 
    textFxState,
    activeSample,
}, ref) => {
    const video1Ref = useRef<HTMLVideoElement>(null);
    const video2Ref = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const animationFrameIdRef = useRef<number>();

    // Expose the canvas element via the forwarded ref
    useImperativeHandle(ref, () => canvasRef.current!);


    useEffect(() => {
        const video1 = video1Ref.current;
        if (video1 && stream1) {
            video1.srcObject = stream1;
            video1.play().catch(e => console.error("Error playing mix output 1:", e));
        }
    }, [stream1]);

    useEffect(() => {
        const video2 = video2Ref.current;
        if (video2 && stream2) {
            video2.srcObject = stream2;
            video2.play().catch(e => console.error("Error playing mix output 2:", e));
        }
    }, [stream2]);

    const getTransitionStyles = () => {
        const progress = crossfader / 100; // 0 to 1
        const easedProgress = 0.5 - 0.5 * Math.cos(progress * Math.PI); // Ease in-out
        
        switch (transitionType) {
            case 'wipe':
                return { style2: { clipPath: `inset(0 ${100 * (1 - progress)}% 0 0)` } };
            case 'tiktok':
                 return { style2: { clipPath: `inset(0 0 ${100 * (1 - progress)}% 0)` } };
            case 'slide':
                 return { style1: { transform: `translateX(${-100 * easedProgress}%)` }, style2: { transform: `translateX(${100 * (1 - easedProgress)}%)` } };
            case 'zoom':
                 return { style1: { transform: `scale(${1 - easedProgress * 0.5})`, opacity: 1 - progress }, style2: { transform: `scale(${0.5 + easedProgress * 0.5})`, opacity: progress } };
            case 'iris':
                return { style2: { clipPath: `circle(${easedProgress * 71}%)` } };
            case 'box':
                return { style2: { clipPath: `inset(${50 * (1-easedProgress)}% ${50 * (1-easedProgress)}%)` } };
            case 'push':
                return { style1: { transform: `translateX(${-100 * progress}%)`}, style2: { transform: `translateX(${-100 * progress}%)`, position: 'absolute', left: '100%', width: '100%' } };
            case 'flip':
                 return { style1: { transform: `perspective(1000px) rotateX(${progress * 180}deg)`, opacity: 1 - (progress > 0.5 ? 1 : 0) }, style2: { transform: `perspective(1000px) rotateX(${(1-progress) * -180}deg)`, opacity: (progress > 0.5 ? 1 : 0) } };
            case 'fade-to-black':
                const ftbOpacity = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
                return { style1: { opacity: progress < 0.5 ? 1 : 0 }, style2: { opacity: progress >= 0.5 ? 1 : 0 }, ftbStyle: { opacity: ftbOpacity, zIndex: 5 } };
             case 'glitch':
                const glitchAmount = progress > 0 && progress < 1 ? Math.random() * 15 : 0;
                return { style1: { transform: `skewX(${glitchAmount}deg)`, opacity: 1 - progress }, style2: { opacity: progress } };
            case 'star-wipe':
                return { style2: { clipPath: `polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)`, transform: `scale(${easedProgress * 2})` } };
            case 'diamond-wipe':
                return { style2: { clipPath: `polygon(50% 0, 100% 50%, 50% 100%, 0 50%)`, transform: `scale(${easedProgress * 2})` } };
            case 'circle-wipe':
                 return { style2: { clipPath: `circle(${easedProgress * 100}% at 50% 50%)` } };
            case 'clock-wipe':
                 return { style2: { clipPath: `path('M 50 50 L 50 0 A 50 50 0 ${progress > 0.5 ? 1 : 0} 1 ${50 + 50 * Math.sin(progress * 2 * Math.PI)} ${50 - 50 * Math.cos(progress * 2 * Math.PI)} Z')` } };
            case 'checkerboard':
                return { style1: { opacity: 1 - progress }, style2: { opacity: progress, clipPath: `polygon(0 0, 50% 0, 50% 50%, 100% 50%, 100% 100%, 50% 100%, 50% 50%, 0 50%)` } };
             case 'venetian-blinds':
                 return { style2: { clipPath: `inset(0 0 0 ${100 - (easedProgress * 100)}%)` } };
            case 'bow-tie':
                 return { style2: { clipPath: `polygon(0 0, 100% 0, ${50 - easedProgress * 50}% 50%, 100% 100%, 0 100%, ${50 - (1-easedProgress) * 50}% 50%)` } };
            case 'barn-doors':
                return { style2: { clipPath: `inset(0 ${50 - easedProgress * 50}% 0 ${50 - easedProgress * 50}%)` } };
             case 'pixelate':
                 return { style1: { filter: `blur(${progress * 10}px)`, opacity: 1-progress }, style2: { filter: `blur(${(1-progress) * 10}px)`, opacity: progress } };
             case 'swirl':
                 return { style1: { transform: `rotate(${progress * 360}deg) scale(${1-progress})`, opacity: 1-progress }, style2: { transform: `rotate(${(1-progress) * -360}deg) scale(${progress})`, opacity: progress } };
             case 'page-peel':
                 return { style2: { transformOrigin: '0 100%', transform: `perspective(1000px) rotateY(${progress * -90}deg)`}};
             case 'cube-rotate':
                  return { style1: { transformOrigin: 'right', transform: `perspective(1000px) rotateY(${progress * -90}deg)`, opacity: 1 - (progress > 0.5 ? 1 : 0) }, style2: { transformOrigin: 'left', transform: `perspective(1000px) rotateY(${(1-progress) * 90}deg)`, opacity: progress } };
            case 'blend':
            case 'dissolve':
            default:
                const opacity1 = crossfader <= 50 ? 1 : 1 - (crossfader - 50) / 50;
                const opacity2 = crossfader >= 50 ? 1 : crossfader / 50;
                return { style1: { opacity: opacity1 }, style2: { opacity: opacity2 } };
        }
    };


    useEffect(() => {
        const canvas = canvasRef.current;
        const video1 = video1Ref.current; // Hidden video element for mix bus
        const video2 = video2Ref.current; // Hidden video element for mix bus
        const ctx = canvas?.getContext('2d');

        const renderFrame = () => {
            if (!canvas || !ctx) {
                animationFrameIdRef.current = requestAnimationFrame(renderFrame);
                return;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'black';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // If a sample is active, render it directly
            if (activeSample) {
                const sampleVideoEl = activeSample.channelId === '1' ? videoEl1 : videoEl2;
                if (sampleVideoEl && sampleVideoEl.readyState >= sampleVideoEl.HAVE_CURRENT_DATA && !sampleVideoEl.paused) {
                    ctx.drawImage(sampleVideoEl, 0, 0, canvas.width, canvas.height);
                }
            } else {
                 // Regular mix logic
                const { style1, style2 } = getTransitionStyles();

                // Draw video 1
                if (video1 && video1.readyState >= video1.HAVE_CURRENT_DATA && !video1.paused) {
                    ctx.save();
                    ctx.globalAlpha = style1?.opacity ?? 1;
                    ctx.drawImage(video1, 0, 0, canvas.width, canvas.height);
                    ctx.restore();
                }
                
                // Draw video 2
                if (video2 && video2.readyState >= video2.HAVE_CURRENT_DATA && !video2.paused) {
                    ctx.save();
                    ctx.globalAlpha = style2?.opacity ?? 1;
                    ctx.drawImage(video2, 0, 0, canvas.width, canvas.height);
                    ctx.restore();
                }
            }


            // Draw Text Overlay
            if (textFxState.visible) {
                 ctx.save();
                ctx.font = `bold ${textFxState.fontSize}px ${FONT_FAMILY_MAP[textFxState.font] || 'sans-serif'}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const x = canvas.width * (textFxState.position.x / 100);
                const y = canvas.height * (textFxState.position.y / 100);

                if (textFxState.isKnockout) {
                    ctx.globalCompositeOperation = 'difference';
                    ctx.fillStyle = 'white';
                } else {
                    ctx.fillStyle = textFxState.color;
                    ctx.shadowColor = 'rgba(0,0,0,0.7)';
                    ctx.shadowBlur = 5;
                }
                
                ctx.fillText(textFxState.text, x, y);
                ctx.restore();
            }
            
            // Draw Cinema Bars
             if (cinemaMode) {
                ctx.save();
                ctx.fillStyle = 'black';
                const barHeight = canvas.height * 0.12;
                ctx.fillRect(0, 0, canvas.width, barHeight);
                ctx.fillRect(0, canvas.height - barHeight, canvas.width, barHeight);
                ctx.restore();
            }

            animationFrameIdRef.current = requestAnimationFrame(renderFrame);
        };
        
        renderFrame();

        return () => {
            if(animationFrameIdRef.current) {
                cancelAnimationFrame(animationFrameIdRef.current);
            }
        };

    }, [crossfader, transitionType, cinemaMode, textFxState, activeSample, videoEl1, videoEl2, stream1, stream2]);


    const hasVideo1 = !!stream1;
    const hasVideo2 = !!stream2;

    return (
        <div className="relative w-full aspect-video bg-card rounded-xl shadow-lg flex items-center justify-center text-muted-foreground border-2 border-primary/50 ring-4 ring-primary/20 overflow-hidden">
            <video ref={video1Ref} playsInline muted className="hidden" />
            <video ref={video2Ref} playsInline muted className="hidden" />
            
            <canvas 
                ref={canvasRef}
                width={1024}
                height={768}
                className="w-full h-full object-contain"
            />

            {!hasVideo1 && !hasVideo2 && !activeSample &&(
                 <div className="absolute inset-0 flex items-center justify-center text-center pointer-events-none">
                    <div>
                        <Monitor size={48} className="mx-auto text-primary" />
                        <p className="mt-4 font-semibold text-lg text-foreground">Mix Output</p>
                    </div>
                </div>
            )}
        </div>
    );
});

MixOutput.displayName = 'MixOutput';
