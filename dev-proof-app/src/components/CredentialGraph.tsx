"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useForceLayout } from "@/hooks/useForceLayout";
import { tierName } from "@/lib/tierName";
import type { TierGraph, TierNode } from "@/lib/graphData";

const WIDTH = 640;
const HEIGHT = 420;

function tierRef(tier: number) {
  return `tier-${tier}/${tierName(tier).toLowerCase().replace(/\s+/g, "-")}`;
}

export function CredentialGraph({
  graph,
  onNodeClick,
}: {
  graph: TierGraph;
  onNodeClick?: (node: TierNode) => void;
}) {
  const { nodes, links } = useForceLayout(graph, WIDTH, HEIGHT);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full max-w-2xl"
      role="img"
      aria-label="Credential tier graph"
    >
      <defs>
        <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {links.map((l) => {
        const merged = l.source.unlocked && l.target.unlocked;
        return (
          <line
            key={`${l.source.id}-${l.target.id}`}
            x1={l.source.x}
            y1={l.source.y}
            x2={l.target.x}
            y2={l.target.y}
            stroke={merged ? "#a855f7" : "#3f3f46"}
            strokeWidth={2}
          />
        );
      })}

      <AnimatePresence>
        {nodes.map((n) => (
          <motion.g
            key={n.id}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <motion.circle
              cx={n.x}
              cy={n.y}
              r={28}
              fill={n.unlocked ? "#a855f7" : "#27272a"}
              stroke={n.unlocked ? "#d8b4fe" : "#52525b"}
              strokeWidth={2}
              filter={n.unlocked ? "url(#node-glow)" : undefined}
              animate={{
                opacity: n.unlocked ? 1 : 0.5,
              }}
              onClick={() => onNodeClick?.(n)}
              style={{ cursor: onNodeClick ? "pointer" : "default" }}
              transition={{ duration: 0.6 }}
            />

            <text
              x={n.x}
              y={n.y + 45}
              textAnchor="middle"
              fontSize={11}
              fontFamily="var(--font-mono)"
              fill={n.unlocked ? "#e4e4e7" : "#71717a"}
            >
              {tierName(n.tier)}
            </text>
          </motion.g>
        ))}
      </AnimatePresence>
    </svg>
  );
}