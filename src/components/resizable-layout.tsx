'use client';

import React, { useState, useEffect } from 'react';
import RGL, { WidthProvider } from 'react-grid-layout';

const ReactGridLayout = WidthProvider(RGL);

interface Panel {
  id: string;
  content: React.ReactNode;
}

interface ResizableLayoutProps {
  panels: Panel[];
}

export function ResizableLayout({ panels }: ResizableLayoutProps) {
  const [isMounted, setIsMounted] = useState(false);

  const defaultLayout = panels.map((panel, index) => ({
    i: panel.id,
    x: index * 6,
    y: 0,
    w: 6,
    h: 4,
    minW: 3,
    minH: 3,
  }));

  const getInitialLayout = () => {
    if (typeof window === 'undefined') {
      return defaultLayout;
    }
    try {
      const savedLayout = localStorage.getItem('mixer-layout');
      return savedLayout ? JSON.parse(savedLayout) : defaultLayout;
    } catch (error) {
      console.error("Failed to parse layout from localStorage", error);
      return defaultLayout;
    }
  };
  
  const [layout, setLayout] = useState(getInitialLayout);

  useEffect(() => {
    setIsMounted(true);
    // setLayout is already initialized with localStorage, 
    // but we could force a re-read here if needed.
    // setLayout(getInitialLayout()); 
  }, []);

  const handleLayoutChange = (newLayout: RGL.Layout[]) => {
    try {
        localStorage.setItem('mixer-layout', JSON.stringify(newLayout));
        setLayout(newLayout);
    } catch (error) {
        console.error("Failed to save layout to localStorage", error);
    }
  };

  if (!isMounted) {
    return null; 
  }

  return (
    <ReactGridLayout
      layout={layout}
      onLayoutChange={handleLayoutChange}
      cols={12}
      rowHeight={30}
      draggableHandle=".react-grid-drag-handle"
    >
      {panels.map((panel) => (
        <div key={panel.id} className="group flex flex-col">
            <div className="react-grid-drag-handle cursor-move h-2 w-full"></div>
            <div className="flex-grow h-full overflow-hidden">
                {panel.content}
            </div>
        </div>
      ))}
    </ReactGridLayout>
  );
}
