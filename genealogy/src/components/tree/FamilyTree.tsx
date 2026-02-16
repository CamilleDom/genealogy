"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { PersonNode } from "./PersonNode";
import { FamilyNode } from "./FamilyNode";
import { PersonSidePanel } from "./PersonSidePanel";
import { TreeControls } from "./TreeControls";
import { useTreeStore } from "@/stores/tree-store";
import { Loader2, TreePine } from "lucide-react";

const nodeTypes = {
  person: PersonNode,
  family: FamilyNode,
};

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

function FamilyTreeInner() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { fitView } = useReactFlow();
  const isFirstLoad = useRef(true);

  const {
    rootPersonId,
    setRootPersonId,
    ancestorDepth,
    descendantDepth,
    refreshCounter,
    selectPerson,
    navigateTo,
    pushHistory,
  } = useTreeStore();

  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // ============================================
  // Chargement des données
  // ============================================
  const fetchTree = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (rootPersonId) params.set("rootId", rootPersonId);
      params.set("ancestors", ancestorDepth.toString());
      params.set("descendants", descendantDepth.toString());

      const response = await fetch(`/api/tree?${params.toString()}`);

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Erreur de chargement");
      }

      const data = await response.json();

      setNodes(data.nodes as Node[]);
      setEdges(data.edges as Edge[]);

      if (data.rootId && !rootPersonId) {
        setRootPersonId(data.rootId);
        pushHistory(data.rootId);
      }

      // Recadrer après un court délai
      setTimeout(() => {
        fitView({ padding: 0.3, maxZoom: 1.2, duration: 500 });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      setNodes([]);
      setEdges([]);
    } finally {
      setIsLoading(false);
      isFirstLoad.current = false;
    }
  }, [
    rootPersonId,
    ancestorDepth,
    descendantDepth,
    setNodes,
    setEdges,
    setRootPersonId,
    pushHistory,
    fitView,
  ]);

  // Charger au montage et quand les paramètres changent
  useEffect(() => {
    fetchTree();
  }, [fetchTree, refreshCounter]);

  // ============================================
  // Interactions
  // ============================================
  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (node.type === "person") {
        const personId = node.id.replace("person-", "");
        selectPerson(personId);
      }
    },
    [selectPerson]
  );

  const handleNodeDoubleClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (node.type === "person") {
        const personId = node.id.replace("person-", "");
        navigateTo(personId);
      }
    },
    [navigateTo]
  );

  const handlePaneClick = useCallback(() => {
    useTreeStore.getState().deselectPerson();
  }, []);

  // ============================================
  // Rendu erreur
  // ============================================
  if (error && nodes.length === 0) {
    return (
      <div className="h-full flex flex-col gap-4">
        <TreeControls isLoading={isLoading} nodeCount={0} />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <TreePine className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-1">
              Aucun arbre à afficher
            </h3>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-2">
      {/* Contrôles */}
      <TreeControls
        isLoading={isLoading}
        nodeCount={nodes.filter((n) => n.type === "person").length}
      />

      {/* Arbre + Panneau détails */}
      <div className="flex-1 flex relative rounded-lg border overflow-hidden">
        {/* Zone React Flow */}
        <div className="flex-1 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-background/80 z-10 flex items-center justify-center">
              <div className="flex items-center gap-3 bg-card border rounded-lg px-4 py-3 shadow-sm">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">
                  Chargement de l&apos;arbre...
                </span>
              </div>
            </div>
          )}

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            onNodeDoubleClick={handleNodeDoubleClick}
            onPaneClick={handlePaneClick}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.3, maxZoom: 1.2 }}
            minZoom={0.05}
            maxZoom={2}
            defaultEdgeOptions={{
              type: "smoothstep",
              animated: false,
            }}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={20} size={1} color="hsl(var(--border))" />
            <Controls
              position="bottom-left"
              showInteractive={false}
              className="!bg-card !border !shadow-sm !rounded-lg"
            />
            <MiniMap
              position="bottom-right"
              pannable
              zoomable
              nodeStrokeColor={(n) => {
                if (n.type === "family") return "#f59e0b";
                const d = n.data as { person?: { gender?: string } };
                switch (d?.person?.gender) {
                  case "MALE": return "#3b82f6";
                  case "FEMALE": return "#ec4899";
                  default: return "#9ca3af";
                }
              }}
              nodeColor={(n) => {
                if (n.type === "family") return "#fef3c7";
                const d = n.data as { person?: { gender?: string } };
                switch (d?.person?.gender) {
                  case "MALE": return "#dbeafe";
                  case "FEMALE": return "#fce7f3";
                  default: return "#f3f4f6";
                }
              }}
              maskColor="hsl(var(--background) / 0.7)"
              className="!bg-card !border !shadow-sm !rounded-lg"
            />
          </ReactFlow>
        </div>

        {/* Panneau latéral */}
        <PersonSidePanel />
      </div>
    </div>
  );
}

// Wrapper avec ReactFlowProvider
import React from "react";

export function FamilyTree() {
  return (
    <ReactFlowProvider>
      <FamilyTreeInner />
    </ReactFlowProvider>
  );
}