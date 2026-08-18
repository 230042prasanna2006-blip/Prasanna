import React, { useEffect, useRef } from 'react';
import { Reel } from '../types';

interface ReelVisualCanvasProps {
  reel: Reel;
  isPlaying: boolean;
  progress: number; // 0 to 100
}

export const ReelVisualCanvas: React.FC<ReelVisualCanvasProps> = ({
  reel,
  isPlaying,
  progress,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const render = () => {
      if (!ctx || !canvas) return;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Background ambient gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      if (reel.theme.pattern === 'code') {
        bgGrad.addColorStop(0, '#1c1917');
        bgGrad.addColorStop(0.5, '#292524');
        bgGrad.addColorStop(1, '#0c0a09');
      } else if (reel.theme.pattern === 'city') {
        bgGrad.addColorStop(0, '#082f49');
        bgGrad.addColorStop(0.5, '#0e7490');
        bgGrad.addColorStop(1, '#020617');
      } else if (reel.theme.pattern === 'interview') {
        bgGrad.addColorStop(0, '#2e1065');
        bgGrad.addColorStop(0.6, '#3b0764');
        bgGrad.addColorStop(1, '#0f172a');
      } else if (reel.theme.pattern === 'hardware') {
        bgGrad.addColorStop(0, '#064e3b');
        bgGrad.addColorStop(0.5, '#022c22');
        bgGrad.addColorStop(1, '#020617');
      } else if (reel.theme.pattern === 'gaming') {
        bgGrad.addColorStop(0, '#1e1b4b');
        bgGrad.addColorStop(0.6, '#312e81');
        bgGrad.addColorStop(1, '#09090b');
      } else if (reel.theme.pattern === 'cloud') {
        bgGrad.addColorStop(0, '#3b0764');
        bgGrad.addColorStop(0.5, '#1e1b4b');
        bgGrad.addColorStop(1, '#030712');
      } else if (reel.theme.pattern === 'security') {
        bgGrad.addColorStop(0, '#4c0519');
        bgGrad.addColorStop(0.5, '#881337');
        bgGrad.addColorStop(1, '#09090b');
      } else {
        bgGrad.addColorStop(0, '#451a03');
        bgGrad.addColorStop(0.5, '#78350f');
        bgGrad.addColorStop(1, '#0c0a09');
      }

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Render Pattern based on reel type
      if (reel.theme.pattern === 'code') {
        // Render fake IDE lines & flashing red stack trace
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (let i = 0; i < 20; i++) {
          const y = 80 + i * 22;
          const lineWidth = Math.sin(i * 1.5 + time * 0.05) * 80 + 160;
          ctx.fillRect(30, y, lineWidth, 10);
        }

        // Highlight Java error stack trace
        const pulse = (Math.sin(time * 0.1) + 1) / 2;
        ctx.fillStyle = `rgba(239, 68, 68, ${0.4 + pulse * 0.4})`;
        ctx.fillRect(30, 260, width - 60, 90);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(30, 260, width - 60, 90);

        ctx.fillStyle = '#fee2e2';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('❌ Exception in thread "main"', 42, 285);
        ctx.fillStyle = '#fca5a5';
        ctx.font = '11px monospace';
        ctx.fillText('java.lang.NullPointerException: line 42', 42, 305);
        ctx.fillText('at com.enterprise.Controller.execute()', 42, 325);
        ctx.fillText('at org.springframework.boot.run()', 42, 340);
      } else if (reel.theme.pattern === 'city') {
        // Google SWE skyline & Architecture blocks
        ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
        for (let b = 0; b < 6; b++) {
          const bx = b * 60 + 10;
          const bh = 140 + Math.sin(b) * 70;
          ctx.fillRect(bx, height - 200 - bh, 50, bh);
          // Windows
          ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
          for (let w = 0; w < 4; w++) {
            ctx.fillRect(bx + 10 + w * 8, height - 200 - bh + 20, 4, 6);
          }
          ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
        }

        // Floating Design Doc Card
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(35, 120, width - 70, 150, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('📄 RFC: Distributed Payments Pipeline', 50, 145);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px monospace';
        ctx.fillText('Client -> API Gateway -> Kafka -> LedgerDB', 50, 175);
        ctx.fillText('Latency Target: p99 < 12ms', 50, 195);
        ctx.fillText('Idempotency: Redis TTL Nonce Cache', 50, 215);
        ctx.fillStyle = '#34d399';
        ctx.fillText('✔ STATUS: Approved by Staff SWE', 50, 245);
      } else if (reel.theme.pattern === 'interview') {
        // Binary Tree Inversion Animation
        const cx = width / 2;
        const cy = 130;
        const wave = Math.sin(time * 0.05);

        // Draw Nodes
        const drawNode = (x: number, y: number, label: string, color: string) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, x, y);
        };

        // Root
        drawNode(cx, cy, '4', '#d946ef');

        // Left & Right
        const leftX = cx - 60 - wave * 10;
        const rightX = cx + 60 + wave * 10;
        const childY = cy + 60;

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 18);
        ctx.lineTo(leftX, childY - 18);
        ctx.moveTo(cx, cy + 18);
        ctx.lineTo(rightX, childY - 18);
        ctx.stroke();

        drawNode(leftX, childY, wave > 0 ? '7' : '2', '#a855f7');
        drawNode(rightX, childY, wave > 0 ? '2' : '7', '#ec4899');

        // Sweating candidate whiteboard alert
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(217, 70, 239, 0.2)';
        ctx.strokeStyle = '#d946ef';
        ctx.strokeRect(30, 270, width - 60, 60);
        ctx.fillRect(30, 270, width - 60, 60);

        ctx.fillStyle = '#fdf4ff';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('leetcode.invertTree(root) // In-Place O(N)', 42, 295);
        ctx.fillStyle = '#f5d0fe';
        ctx.font = '11px sans-serif';
        ctx.fillText('swap(node.left, node.right); // Post-order DFS', 42, 315);
      } else if (reel.theme.pattern === 'hardware') {
        // Thermal & RAM Benchmark graph
        ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
        ctx.fillRect(30, 90, width - 60, 180);
        ctx.strokeStyle = '#10b981';
        ctx.strokeRect(30, 90, width - 60, 180);

        // Grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        for (let g = 0; g < 4; g++) {
          const gy = 110 + g * 35;
          ctx.beginPath();
          ctx.moveTo(40, gy);
          ctx.lineTo(width - 40, gy);
          ctx.stroke();
        }

        // Benchmark Bars
        const bar1 = 120 + Math.sin(time * 0.08) * 15;
        const bar2 = 190 + Math.cos(time * 0.08) * 20;

        ctx.fillStyle = '#34d399';
        ctx.fillRect(60, 120, bar1, 24);
        ctx.fillStyle = '#f87171';
        ctx.fillRect(60, 160, bar2, 24);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('M3 Pro Unified Memory: 24GB (38s compile)', 65, 136);
        ctx.fillText('16GB DDR5 ThinkPad: Swapping (82s compile)', 65, 176);

        ctx.fillStyle = '#6ee7b7';
        ctx.font = '11px monospace';
        ctx.fillText('Docker 12 containers + Local DB RAM: 18.4 GB', 40, 245);
      } else if (reel.theme.pattern === 'gaming') {
        // Real-time Water Wave Mesh Simulation
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.8)';
        ctx.lineWidth = 1.8;

        for (let row = 0; row < 6; row++) {
          ctx.beginPath();
          for (let x = 0; x < width; x += 15) {
            const waveY =
              140 +
              row * 24 +
              Math.sin(x * 0.03 + time * 0.08 + row) * 16 +
              Math.cos(x * 0.05 - time * 0.04) * 8;
            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
          }
          ctx.stroke();
        }

        ctx.fillStyle = 'rgba(30, 27, 75, 0.8)';
        ctx.strokeStyle = '#6366f1';
        ctx.strokeRect(30, 280, width - 60, 50);
        ctx.fillRect(30, 280, width - 60, 50);

        ctx.fillStyle = '#c7d2fe';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('HLSL Compute: Navier-Stokes Simulation', 42, 300);
        ctx.fillStyle = '#818cf8';
        ctx.fillText('GPU Parallel: 10,240 CUDA Cores @ 240 FPS', 42, 318);
      } else if (reel.theme.pattern === 'cloud') {
        // Raft Consensus Network Topology
        const cx = width / 2;
        const cy = 160;
        const nodes = [
          { x: cx, y: cy - 50, label: 'Leader', active: true },
          { x: cx - 60, y: cy + 30, label: 'Follower 1', active: true },
          { x: cx + 60, y: cy + 30, label: 'Follower 2', active: true },
          { x: cx - 90, y: cy - 20, label: 'Partitioned', active: false },
        ];

        // Connection lines with heartbeat particles
        nodes.forEach(n => {
          ctx.strokeStyle = n.active ? 'rgba(168, 85, 247, 0.4)' : 'rgba(239, 68, 68, 0.4)';
          ctx.setLineDash(n.active ? [] : [4, 4]);
          ctx.beginPath();
          ctx.moveTo(cx, cy - 50);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = n.active ? '#a855f7' : '#ef4444';
          ctx.beginPath();
          ctx.arc(n.x, n.y, 14, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = '9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(n.label, n.x, n.y + 24);
        });

        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(46, 16, 101, 0.8)';
        ctx.strokeStyle = '#a855f7';
        ctx.strokeRect(30, 270, width - 60, 60);
        ctx.fillRect(30, 270, width - 60, 60);

        ctx.fillStyle = '#f3e8ff';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('RAFT: Quorum Election (3/5 Nodes Ok)', 42, 292);
        ctx.fillStyle = '#d8b4fe';
        ctx.font = '10px monospace';
        ctx.fillText('Split-Brain Avoided: Non-majority drops writes', 42, 312);
      } else if (reel.theme.pattern === 'security') {
        // Hexadecimal memory buffer corruption
        ctx.fillStyle = 'rgba(244, 63, 94, 0.15)';
        ctx.fillRect(30, 90, width - 60, 180);
        ctx.strokeStyle = '#f43f5e';
        ctx.strokeRect(30, 90, width - 60, 180);

        const hexAddresses = [
          '0x7fff5fbff800:  41 41 41 41  [AAAA] BUFFER',
          '0x7fff5fbff810:  41 41 41 41  [AAAA] OVERFLOW',
          '0x7fff5fbff820:  de ad be ef  [OVERWRITTEN RET]',
          '0x7fff5fbff830:  root_shell()  [PRIV ESCALATION]',
        ];

        hexAddresses.forEach((line, idx) => {
          ctx.fillStyle = idx >= 2 ? '#fda4af' : '#cbd5e1';
          ctx.font = idx >= 2 ? 'bold 11px monospace' : '11px monospace';
          ctx.fillText(line, 40, 125 + idx * 28);
        });

        ctx.fillStyle = '#f43f5e';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('💥 CVE-2021-3156: Heap Buffer Overflow', 40, 245);
      } else {
        // Food / Snack Tier List
        const tiers = [
          { rank: 'S Tier', item: 'Spicy Shin Ramyun + Egg 🍜', bg: '#ef4444' },
          { rank: 'A Tier', item: 'Cold Leftover Pizza 🍕', bg: '#f97316' },
          { rank: 'B Tier', item: 'Monster Energy & Chips ⚡️', bg: '#eab308' },
        ];

        tiers.forEach((tier, i) => {
          const ty = 100 + i * 55;
          ctx.fillStyle = tier.bg;
          ctx.fillRect(35, ty, 60, 42);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(tier.rank, 65, ty + 25);

          ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
          ctx.fillRect(100, ty, width - 135, 42);
          ctx.fillStyle = '#fef08a';
          ctx.font = '12px sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(tier.item, 110, ty + 25);
        });
      }

      if (isPlaying) {
        time += 0.8;
      }
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [reel, isPlaying, progress]);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        width={380}
        height={560}
        className="w-full h-full object-cover rounded-2xl"
      />

      {/* Floating Animated Grid Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)] pointer-events-none" />

      {/* Sound Visualizer Wave Bars in top corner */}
      <div className="absolute top-4 right-4 flex items-end gap-1 bg-black/40 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10">
        <div className="w-1 bg-cyan-400 rounded-full animate-pulse h-3" />
        <div
          className="w-1 bg-indigo-400 rounded-full animate-pulse h-5"
          style={{ animationDelay: '150ms' }}
        />
        <div
          className="w-1 bg-purple-400 rounded-full animate-pulse h-2"
          style={{ animationDelay: '300ms' }}
        />
        <span className="text-[10px] text-white/70 font-mono ml-1">LIVE AUDIO</span>
      </div>
    </div>
  );
};
