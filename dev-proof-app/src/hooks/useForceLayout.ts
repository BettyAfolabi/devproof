/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo } from "react";
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide } from "d3-force";
import type { TierGraph, TierNode } from "@/lib/graphData";

export interface PositionedNode extends TierNode {
  x: number;
  y: number;
}

export interface PositionedGraph {
  nodes: PositionedNode[];
  links: { source: PositionedNode; target: PositionedNode }[];
}

export function useForceLayout(
  graph: TierGraph,
  width: number,
  height: number
): PositionedGraph {
  return useMemo(() => {
    const simNodes = graph.nodes.map((n) => ({ ...n }));
    const nodeById = new Map(simNodes.map((n) => [n.id, n]));

    const simLinks = graph.links.map((l) => ({
      source: l.source,
      target: l.target,
    }));

    const simulation = forceSimulation(simNodes as any)
      .force(
        "link",
        forceLink(simLinks as any)
          .id((d: any) => d.id)
          .distance(140)
      )
      .force("charge", forceManyBody().strength(-300))
      .force("center", forceCenter(width / 2, height / 2))
      .force("collide", forceCollide(50))
      .stop();

    simulation.tick(300);

    const positionedNodes = simNodes as unknown as PositionedNode[];

    const positionedLinks = graph.links.map((l) => ({
      source: nodeById.get(l.source) as unknown as PositionedNode,
      target: nodeById.get(l.target) as unknown as PositionedNode,
    }));

    return { nodes: positionedNodes, links: positionedLinks };
  }, [graph, width, height]);
}