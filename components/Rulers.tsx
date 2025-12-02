// ============================================
// Canvas Rulers Component
// Horizontal and vertical rulers with guides
// ============================================

import React, { useState, useCallback, useMemo } from 'react';
import { A4_WIDTH_PX, A4_HEIGHT_PX, GRID_SIZE } from '../constants';

interface RulersProps {
    zoom: number;
    scrollX: number;
    scrollY: number;
    width: number;
    height: number;
    showRulers: boolean;
    guides: { x: number[]; y: number[] };
    onAddGuide: (type: 'x' | 'y', position: number) => void;
    onRemoveGuide: (type: 'x' | 'y', index: number) => void;
    selectedGuide: { type: 'x' | 'y'; index: number } | null;
    onSelectGuide: (guide: { type: 'x' | 'y'; index: number } | null) => void;
}

export const Rulers: React.FC<RulersProps> = ({
    zoom,
    scrollX,
    scrollY,
    width = A4_WIDTH_PX,
    height = A4_HEIGHT_PX,
    showRulers,
    guides,
    onAddGuide,
    onRemoveGuide,
    selectedGuide,
    onSelectGuide
}) => {
    const [hoveredPosition, setHoveredPosition] = useState<{ type: 'x' | 'y'; pos: number } | null>(null);

    const rulerSize = 24;
    const majorTickInterval = 100;
    const minorTickInterval = 10;

    // Generate tick marks for rulers
    const horizontalTicks = useMemo(() => {
        const ticks: Array<{ position: number; label: string | null; major: boolean }> = [];
        for (let i = 0; i <= width; i += minorTickInterval) {
            ticks.push({
                position: i,
                label: i % majorTickInterval === 0 ? String(i) : null,
                major: i % majorTickInterval === 0
            });
        }
        return ticks;
    }, [width]);

    const verticalTicks = useMemo(() => {
        const ticks: Array<{ position: number; label: string | null; major: boolean }> = [];
        for (let i = 0; i <= height; i += minorTickInterval) {
            ticks.push({
                position: i,
                label: i % majorTickInterval === 0 ? String(i) : null,
                major: i % majorTickInterval === 0
            });
        }
        return ticks;
    }, [height]);

    // Handle click on ruler to add guide
    const handleHorizontalClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / zoom + scrollX;
        if (x >= 0 && x <= width) {
            onAddGuide('x', Math.round(x));
        }
    }, [zoom, scrollX, width, onAddGuide]);

    const handleVerticalClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const y = (e.clientY - rect.top) / zoom + scrollY;
        if (y >= 0 && y <= height) {
            onAddGuide('y', Math.round(y));
        }
    }, [zoom, scrollY, height, onAddGuide]);

    if (!showRulers) return null;

    return (
        <>
            {/* Horizontal Ruler */}
            <div 
                className="absolute top-0 left-0 right-0 bg-slate-100 border-b border-slate-300 z-20 select-none cursor-pointer"
                style={{ 
                    height: rulerSize, 
                    marginLeft: rulerSize,
                    overflow: 'hidden'
                }}
                onClick={handleHorizontalClick}
                onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / zoom + scrollX;
                    setHoveredPosition({ type: 'x', pos: Math.round(x) });
                }}
                onMouseLeave={() => setHoveredPosition(null)}
            >
                <svg 
                    width={width * zoom} 
                    height={rulerSize}
                    style={{ transform: `translateX(${-scrollX * zoom}px)` }}
                >
                    {horizontalTicks.map((tick, i) => (
                        <g key={i}>
                            <line
                                x1={tick.position * zoom}
                                y1={tick.major ? 0 : rulerSize * 0.5}
                                x2={tick.position * zoom}
                                y2={rulerSize}
                                stroke="#94a3b8"
                                strokeWidth={tick.major ? 1 : 0.5}
                            />
                            {tick.label && (
                                <text
                                    x={tick.position * zoom + 3}
                                    y={10}
                                    fontSize={9}
                                    fill="#64748b"
                                >
                                    {tick.label}
                                </text>
                            )}
                        </g>
                    ))}
                    {/* Guides on ruler */}
                    {guides.x.map((pos, i) => (
                        <g key={`guide-x-${i}`}>
                            <line
                                x1={pos * zoom}
                                y1={0}
                                x2={pos * zoom}
                                y2={rulerSize}
                                stroke="#6366f1"
                                strokeWidth={2}
                            />
                            <rect
                                x={pos * zoom - 4}
                                y={rulerSize - 8}
                                width={8}
                                height={8}
                                fill="#6366f1"
                                rx={2}
                            />
                        </g>
                    ))}
                    {/* Hover indicator */}
                    {hoveredPosition?.type === 'x' && (
                        <line
                            x1={hoveredPosition.pos * zoom}
                            y1={0}
                            x2={hoveredPosition.pos * zoom}
                            y2={rulerSize}
                            stroke="#6366f1"
                            strokeWidth={1}
                            strokeDasharray="2,2"
                            opacity={0.5}
                        />
                    )}
                </svg>
                {/* Position indicator */}
                {hoveredPosition?.type === 'x' && (
                    <div 
                        className="absolute top-0 px-1.5 py-0.5 bg-indigo-600 text-white text-[10px] rounded-b pointer-events-none"
                        style={{ left: (hoveredPosition.pos - scrollX) * zoom + rulerSize - 15 }}
                    >
                        {hoveredPosition.pos}px
                    </div>
                )}
            </div>

            {/* Vertical Ruler */}
            <div 
                className="absolute top-0 left-0 bottom-0 bg-slate-100 border-r border-slate-300 z-20 select-none cursor-pointer"
                style={{ 
                    width: rulerSize, 
                    marginTop: rulerSize,
                    overflow: 'hidden'
                }}
                onClick={handleVerticalClick}
                onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const y = (e.clientY - rect.top) / zoom + scrollY;
                    setHoveredPosition({ type: 'y', pos: Math.round(y) });
                }}
                onMouseLeave={() => setHoveredPosition(null)}
            >
                <svg 
                    width={rulerSize} 
                    height={height * zoom}
                    style={{ transform: `translateY(${-scrollY * zoom}px)` }}
                >
                    {verticalTicks.map((tick, i) => (
                        <g key={i}>
                            <line
                                x1={tick.major ? 0 : rulerSize * 0.5}
                                y1={tick.position * zoom}
                                x2={rulerSize}
                                y2={tick.position * zoom}
                                stroke="#94a3b8"
                                strokeWidth={tick.major ? 1 : 0.5}
                            />
                            {tick.label && (
                                <text
                                    x={3}
                                    y={tick.position * zoom + 10}
                                    fontSize={9}
                                    fill="#64748b"
                                    transform={`rotate(-90, 10, ${tick.position * zoom})`}
                                >
                                    {tick.label}
                                </text>
                            )}
                        </g>
                    ))}
                    {/* Guides on ruler */}
                    {guides.y.map((pos, i) => (
                        <g key={`guide-y-${i}`}>
                            <line
                                x1={0}
                                y1={pos * zoom}
                                x2={rulerSize}
                                y2={pos * zoom}
                                stroke="#6366f1"
                                strokeWidth={2}
                            />
                            <rect
                                x={rulerSize - 8}
                                y={pos * zoom - 4}
                                width={8}
                                height={8}
                                fill="#6366f1"
                                rx={2}
                            />
                        </g>
                    ))}
                    {/* Hover indicator */}
                    {hoveredPosition?.type === 'y' && (
                        <line
                            x1={0}
                            y1={hoveredPosition.pos * zoom}
                            x2={rulerSize}
                            y2={hoveredPosition.pos * zoom}
                            stroke="#6366f1"
                            strokeWidth={1}
                            strokeDasharray="2,2"
                            opacity={0.5}
                        />
                    )}
                </svg>
                {/* Position indicator */}
                {hoveredPosition?.type === 'y' && (
                    <div 
                        className="absolute left-6 px-1.5 py-0.5 bg-indigo-600 text-white text-[10px] rounded-r pointer-events-none whitespace-nowrap"
                        style={{ top: (hoveredPosition.pos - scrollY) * zoom + rulerSize - 8 }}
                    >
                        {hoveredPosition.pos}px
                    </div>
                )}
            </div>

            {/* Corner box */}
            <div 
                className="absolute top-0 left-0 bg-slate-200 border-r border-b border-slate-300 z-30 flex items-center justify-center"
                style={{ width: rulerSize, height: rulerSize }}
            >
                <div className="w-2 h-2 bg-slate-400 rounded-sm" />
            </div>

            {/* Guide lines on canvas */}
            <svg 
                className="absolute pointer-events-none z-10" 
                style={{ 
                    left: rulerSize, 
                    top: rulerSize,
                    width: '100%',
                    height: '100%'
                }}
            >
                {guides.x.map((pos, i) => (
                    <line
                        key={`vguide-${i}`}
                        x1={(pos - scrollX) * zoom}
                        y1={0}
                        x2={(pos - scrollX) * zoom}
                        y2="100%"
                        stroke="#6366f1"
                        strokeWidth={1}
                        strokeDasharray="4,4"
                        opacity={selectedGuide?.type === 'x' && selectedGuide?.index === i ? 1 : 0.5}
                    />
                ))}
                {guides.y.map((pos, i) => (
                    <line
                        key={`hguide-${i}`}
                        x1={0}
                        y1={(pos - scrollY) * zoom}
                        x2="100%"
                        y2={(pos - scrollY) * zoom}
                        stroke="#6366f1"
                        strokeWidth={1}
                        strokeDasharray="4,4"
                        opacity={selectedGuide?.type === 'y' && selectedGuide?.index === i ? 1 : 0.5}
                    />
                ))}
            </svg>
        </>
    );
};

// Grid overlay component
export const GridOverlay: React.FC<{
    show: boolean;
    zoom: number;
    gridSize?: number;
    width?: number;
    height?: number;
}> = ({ 
    show, 
    zoom, 
    gridSize = GRID_SIZE, 
    width = A4_WIDTH_PX, 
    height = A4_HEIGHT_PX 
}) => {
    if (!show) return null;

    const scaledSize = gridSize * zoom;
    
    return (
        <div 
            className="absolute inset-0 pointer-events-none z-0"
            style={{
                backgroundImage: `
                    linear-gradient(to right, rgba(99, 102, 241, 0.1) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(99, 102, 241, 0.1) 1px, transparent 1px)
                `,
                backgroundSize: `${scaledSize}px ${scaledSize}px`
            }}
        />
    );
};

// Smart guides component for alignment
export const SmartGuides: React.FC<{
    guides: Array<{
        type: 'vertical' | 'horizontal' | 'center-v' | 'center-h';
        position: number;
        start: number;
        end: number;
    }>;
    zoom: number;
}> = ({ guides, zoom }) => {
    if (guides.length === 0) return null;

    return (
        <svg className="absolute inset-0 pointer-events-none z-50">
            {guides.map((guide, i) => {
                const isVertical = guide.type === 'vertical' || guide.type === 'center-v';
                const isCenter = guide.type === 'center-v' || guide.type === 'center-h';
                const color = isCenter ? '#f59e0b' : '#10b981';

                if (isVertical) {
                    return (
                        <line
                            key={i}
                            x1={guide.position * zoom}
                            y1={guide.start * zoom}
                            x2={guide.position * zoom}
                            y2={guide.end * zoom}
                            stroke={color}
                            strokeWidth={1}
                            strokeDasharray={isCenter ? "4,2" : "2,2"}
                        />
                    );
                } else {
                    return (
                        <line
                            key={i}
                            x1={guide.start * zoom}
                            y1={guide.position * zoom}
                            x2={guide.end * zoom}
                            y2={guide.position * zoom}
                            stroke={color}
                            strokeWidth={1}
                            strokeDasharray={isCenter ? "4,2" : "2,2"}
                        />
                    );
                }
            })}
        </svg>
    );
};
