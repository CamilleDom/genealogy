"use client";

import { useState, useCallback, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { PersonNode } from "./PersonNode";
import { FamilyNode } from "./FamilyNode";
import { PersonDetailPanel } from "./PersonDetailPanel";
import { TreeControls } from "./TreeControls";
import { Loader2, TreePine } from "lucide-react";

const nodeTypes = {
  person: PersonNode,
  family: FamilyNode,
};

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

export function FamilyTree() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [rootId, setRootId] = useState<string | null>(null);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ============================================
  // Chargement des données
  // ============================================
  const fetchTree = useCallback(async (personId?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (personId) params.set("rootId", personId);
      params.set("ancestors", "4");
      params.set("descendants", "4");

      const response = await fetch(`/api/tree?${params.toString()}`);

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Erreur de chargement");
      }

      const data = await response.json();

      setNodes(data.nodes as Node[]);
      setEdges(data.edges as Edge[]);
      setRootId(data.rootId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      setNodes([]);
      setEdges([]);
    } finally {
      setIsLoading(false);
    }
  }, [setNodes, setEdges]);

  // Chargement initial
  useEffect(() => {
    fetchTree();
  }, [fetchTree]);

  // ============================================
  // Interactions
  // ============================================
  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (node.type === "person") {
        const personId = node.id.replace("person-", "");
        setSelectedPersonId(personId);
      }
    },
    []
  );

  const handleNodeDoubleClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (node.type === "person") {
        const personId = node.id.replace("person-", "");
        setRootId(personId);
        fetchTree(personId);
        setSelectedPersonId(null);
      }
    },
    [fetchTree]
  );

  const handleRootChange = useCallback(
    (id: string) => {
      setRootId(id);
      fetchTree(id);
      setSelectedPersonId(null);
    },
    [fetchTree]
  );

  const handleNavigate = useCallback(
    (id: string) => {
      setRootId(id);
      fetchTree(id);
      setSelectedPersonId(id);
    },
    [fetchTree]
  );

  const handleReset = useCallback(() => {
    fetchTree(rootId ?? undefined);
  }, [fetchTree, rootId]);

  // ============================================
  // Rendu
  // ============================================
  if (error && nodes.length === 0) {
    return (
      <div className="h-full flex flex-col">
        <TreeControls
          rootId={rootId}
          onRootChange={handleRootChange}
          onReset={handleReset}
          isLoading={isLoading}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <TreePine className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-1">Aucun arbre à afficher</h3>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Contrôles */}
      <TreeControls
        rootId={rootId}
        onRootChange={handleRootChange}
        onReset={handleReset}
        isLoading={isLoading}
      />

      {/* Arbre + Panneau détails */}
      <div className="flex-1 flex relative">
        {/* Zone React Flow */}
        <div className="flex-1 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-background/80 z-10 flex items-center justify-center">
              <div className="flex items-center gap-3">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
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
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{
              padding: 0.3,
              maxZoom: 1.2,
            }}
            minZoom={0.1}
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
              className="!bg-card !border !shadow-sm"
            />
            <MiniMap
              position="bottom-right"
              nodeStrokeColor={(n) => {
                if (n.type === "family") return "#f59e0b";
                const data = n.data as { person?: { gender?: string } };
                switch (data?.person?.gender) {
                  case "MALE": return "#3b82f6";
                  case "FEMALE": return "#ec4899";
                  default: return "#9ca3af";
                }
              }}
              nodeColor={(n) => {
                if (n.type === "family") return "#fef3c7";
                const data = n.data as { person?: { gender?: string } };
                switch (data?.person?.gender) {
                  case "MALE": return "#dbeafe";
                  case "FEMALE": return "#fce7f3";
                  default: return "#f3f4f6";
                }
              }}
              maskColor="hsl(var(--background) / 0.7)"
              className="!bg-card !border !shadow-sm"
            />
          </ReactFlow>
        </div>

        {/* Panneau détails */}
        {selectedPersonId && (
          <PersonDetailPanel
            personId={selectedPersonId}
            onClose={() => setSelectedPersonId(null)}
            onNavigate={handleNavigate}
          />
        )}
      </div>
    </div>
  );
}