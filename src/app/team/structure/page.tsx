"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "dagre";
import {
  ChevronUp,
  Crosshair,
  Maximize2,
  Minimize2,
  Plus,
  Search,
  Users,
  X
} from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { PavilionLandscapeOverlay } from "@/components/shared/OrientalMotifs";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { getTeamStats } from "@/services/referral";
import { useDemoStore } from "@/store/useDemoStore";
import type { TeamMember } from "@/types/domain";
import { formatRMCompact } from "@/utils/format";

type MemberNodeData = {
  member: TeamMember;
  expanded: boolean;
  hasChildren: boolean;
  highlighted: boolean;
  onToggleExpand: (id: string) => void;
  onSelect: (member: TeamMember) => void;
};

function TeamMemberNode({ data }: NodeProps<Node<MemberNodeData>>) {
  const { member, expanded, hasChildren, highlighted, onToggleExpand, onSelect } = data;
  const isRoot = member.depth === 0;

  return (
    <div
      onClick={() => onSelect(member)}
      className={`w-[176px] cursor-pointer rounded-2xl border bg-white p-3 shadow-card transition ${
        highlighted
          ? "border-2 border-fujing-btn ring-4 ring-brand-primary/50"
          : isRoot
            ? "border-brand-dark bg-gradient-to-br from-white to-brand-light"
            : "border-fujing-border hover:border-brand-dark/60"
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-brand-dark !w-2 !h-2" />

      <div className="flex items-center gap-2.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
            isRoot
              ? "bg-fujing-btn text-white"
              : "bg-brand-light text-fujing-btn"
          }`}
        >
          {member.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className="truncate text-xs font-bold text-fujing-text">{member.name}</span>
            <span className="rounded-full bg-fujing-goldLight px-1.5 py-0.5 text-[9px] font-semibold text-fujing-warning">
              {member.tier}
            </span>
          </div>
          <div className="font-inter text-[10px] text-fujing-textMuted">
            ID {member.memberNo}
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-fujing-border/60 pt-2 text-[10px]">
        <span className="text-fujing-textSecondary">
          {member.totalSubCount > 0 ? `下属成员 ${member.totalSubCount} 人` : "个人成员"}
        </span>
        {hasChildren && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(member.id);
            }}
            aria-label={expanded ? `收起 ${member.name}` : `展开 ${member.name}`}
            className="fujing-btn-gradient flex h-6 w-6 items-center justify-center rounded-full text-white shadow-sm transition active:scale-90"
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-brand-dark !w-2 !h-2" />
    </div>
  );
}

const nodeTypes = { memberNode: TeamMemberNode };

function layoutTree(nodes: Node<MemberNodeData>[], edges: Edge[]) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "TB", nodesep: 28, ranksep: 64 });

  nodes.forEach((n) => g.setNode(n.id, { width: 184, height: 108 }));
  edges.forEach((e) => g.setEdge(e.source, e.target));
  dagre.layout(g);

  return nodes.map((n) => {
    const pos = g.node(n.id);
    return {
      ...n,
      position: { x: pos.x - 92, y: pos.y - 54 }
    };
  });
}

function TreeCanvas({
  members,
  expandedIds,
  highlightedId,
  onToggleExpand,
  onSelectMember
}: {
  members: TeamMember[];
  expandedIds: Set<string>;
  highlightedId: string | null;
  onToggleExpand: (id: string) => void;
  onSelectMember: (m: TeamMember) => void;
}) {
  const { setCenter, fitView } = useReactFlow();

  const { nodes, edges } = useMemo(() => {
    const byParent = new Map<string | null, TeamMember[]>();
    for (const m of members) {
      const list = byParent.get(m.parentId) || [];
      list.push(m);
      byParent.set(m.parentId, list);
    }

    const visible: TeamMember[] = [];
    const root = members.find((m) => m.parentId === null);
    if (root) {
      const queue = [root];
      while (queue.length > 0) {
        const cur = queue.shift()!;
        visible.push(cur);
        if (expandedIds.has(cur.id)) {
          const kids = byParent.get(cur.id) || [];
          queue.push(...kids);
        }
      }
    }

    const rawNodes: Node<MemberNodeData>[] = visible.map((m) => ({
      id: m.id,
      type: "memberNode",
      position: { x: 0, y: 0 },
      data: {
        member: m,
        expanded: expandedIds.has(m.id),
        hasChildren: (byParent.get(m.id)?.length || 0) > 0,
        highlighted: highlightedId === m.id,
        onToggleExpand,
        onSelect: onSelectMember
      }
    }));

    const visibleIds = new Set(visible.map((m) => m.id));
    const rawEdges: Edge[] = visible
      .filter((m) => m.parentId && visibleIds.has(m.parentId))
      .map((m) => ({
        id: `e-${m.parentId}-${m.id}`,
        source: m.parentId!,
        target: m.id,
        type: "smoothstep",
        style: { stroke: "#58D2E8", strokeWidth: 2 }
      }));

    return {
      nodes: layoutTree(rawNodes, rawEdges),
      edges: rawEdges
    };
  }, [members, expandedIds, highlightedId, onToggleExpand, onSelectMember]);

  const focusNode = useCallback(
    (id: string) => {
      const found = nodes.find((n) => n.id === id);
      if (found) {
        setCenter(found.position.x + 92, found.position.y + 54, { zoom: 1, duration: 400 });
      }
    },
    [nodes, setCenter]
  );

  return (
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.16, maxZoom: 1.05 }}
        minZoom={0.4}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#BFEBF2" gap={20} />
        <Controls showInteractive={false} />
      </ReactFlow>

      <div className="absolute right-3 top-3 z-10 flex gap-2">
        <button
          type="button"
          onClick={() => focusNode("tm-root")}
          className="inline-flex items-center gap-1 rounded-xl border border-fujing-border bg-white/95 px-3 py-2 text-xs font-semibold text-fujing-btn shadow-card"
        >
          <Crosshair className="h-3.5 w-3.5" />
          回到我
        </button>
        <button
          type="button"
          onClick={() => fitView({ duration: 350 })}
          className="rounded-xl border border-fujing-border bg-white/95 px-3 py-2 text-xs font-medium text-fujing-textSecondary shadow-card"
        >
          适应屏幕
        </button>
      </div>
    </div>
  );
}

export default function TeamStructurePage() {
  const teamMembers = useDemoStore((s) => s.teamMembers);
  const stats = useMemo(() => getTeamStats(teamMembers), [teamMembers]);

  const [viewMode, setViewMode] = useState<"tree" | "list">("tree");
  const [search, setSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(["tm-root"]));
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const featuredDirect = teamMembers.find((m) => m.id === "tm-mei") || teamMembers[1];
  const previewMember = selectedMember || featuredDirect;

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSearchLocate = (query: string) => {
    setSearch(query);
    const q = query.trim().toLowerCase();
    if (!q) {
      setHighlightedId(null);
      return;
    }
    const found = teamMembers.find(
      (m) => m.name.toLowerCase().includes(q) || m.memberNo.includes(q)
    );
    if (found) {
      // Expand all ancestors so node is visible in tree
      const next = new Set(expandedIds);
      let cur: TeamMember | undefined = found;
      while (cur?.parentId) {
        next.add(cur.parentId);
        cur = teamMembers.find((m) => m.id === cur?.parentId);
      }
      setExpandedIds(next);
      setHighlightedId(found.id);
    }
  };

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teamMembers.filter((m) => {
      if (m.id === "tm-root") return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.memberNo.includes(q);
    });
  }, [teamMembers, search]);

  return (
    <MemberShell>
      <SubPageHeader
        title="团队架构"
        backHref="/team"
        rightSlot={
          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            aria-label="切换全屏"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-fujing-border bg-white text-fujing-btn"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        }
      />

      <div className="space-y-4 px-4 pt-4 lg:px-8">
        {/* Landscape Header Stats (Full Light Cyan Ink Mountain Banner) */}
        <section className="relative overflow-hidden rounded-[22px] border border-white/80 p-4 shadow-card">
          <img
            src="/assets/landscape/hero-ink-cyan.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div className="relative z-10 grid grid-cols-3 divide-x divide-fujing-text/10 text-center">
            <div>
              <div className="text-[11px] text-fujing-textSecondary">团队人数</div>
              <div className="mt-1 tabular-nums font-inter text-xl font-bold text-fujing-text">
                {stats.totalMembers}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-fujing-textSecondary">直属成员</div>
              <div className="mt-1 tabular-nums font-inter text-xl font-bold text-fujing-text">
                {stats.directMembers}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-fujing-textSecondary">间接成员</div>
              <div className="mt-1 tabular-nums font-inter text-xl font-bold text-fujing-text">
                {stats.indirectMembers}
              </div>
            </div>
          </div>
        </section>

        {/* Search + View Tabs (Clean stacked layout on mobile) */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-fujing-textMuted" />
            <input
              type="search"
              value={search}
              onChange={(e) => handleSearchLocate(e.target.value)}
              placeholder="搜索成员姓名或编号（如 Mei / 10102）"
              className="h-10 w-full rounded-2xl border border-fujing-border bg-white pl-10 pr-4 text-xs text-fujing-text outline-none focus:border-brand-dark"
            />
          </div>
          <div className="grid grid-cols-2 rounded-2xl border border-fujing-border bg-white p-1 sm:flex">
            <button
              type="button"
              onClick={() => setViewMode("tree")}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${
                viewMode === "tree" ? "fujing-btn-gradient text-white" : "text-fujing-textSecondary"
              }`}
            >
              架构图
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${
                viewMode === "list" ? "fujing-btn-gradient text-white" : "text-fujing-textSecondary"
              }`}
            >
              成员列表
            </button>
          </div>
        </div>

        {/* Interactive Tree View */}
        {viewMode === "tree" ? (
          <div
            className={`fujing-card overflow-hidden ${
              fullscreen ? "fixed inset-4 z-50 h-auto" : "h-[400px]"
            }`}
          >
            {fullscreen && (
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="absolute left-3 top-3 z-20 inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-fujing-text shadow-card"
              >
                <X className="h-3.5 w-3.5" /> 退出全屏
              </button>
            )}
            <ReactFlowProvider>
              <TreeCanvas
                members={teamMembers}
                expandedIds={expandedIds}
                highlightedId={highlightedId}
                onToggleExpand={toggleExpand}
                onSelectMember={setSelectedMember}
              />
            </ReactFlowProvider>
          </div>
        ) : (
          /* Member List View */
          <div className="space-y-2.5">
            {filteredList.length === 0 ? (
              <div className="fujing-card py-12 text-center text-xs text-fujing-textMuted">
                未找到匹配的团队成员
              </div>
            ) : (
              filteredList.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMember(m)}
                  className="fujing-card flex w-full items-center justify-between gap-3 p-3.5 text-left transition hover:border-brand-dark/40"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-light text-xs font-bold text-fujing-btn">
                      {m.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-fujing-text">{m.name}</span>
                        <span className="rounded-full bg-fujing-goldLight px-2 py-0.5 text-[10px] font-semibold text-fujing-warning">
                          {m.tier}
                        </span>
                      </div>
                      <div className="text-xs text-fujing-textMuted">
                        ID {m.memberNo} · L{m.depth} · 下属 {m.totalSubCount} 人
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="tabular-nums font-inter text-sm font-bold text-fujing-btn">
                      {formatRMCompact(m.personalSalesSen)}
                    </div>
                    <div className="text-[10px] text-fujing-textMuted">本月个人销售</div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Persistent Light Cyan Ink-Wash Selected Member Bar (matching Reference 1) */}
      {previewMember && !fullscreen && (
        <div className="mx-auto mt-3 max-w-[1200px] px-4 lg:px-8">
          <div className="fujing-primary-gradient relative flex items-center justify-between gap-3 overflow-hidden rounded-[22px] border border-white/85 px-4 py-3.5 shadow-card">
            <PavilionLandscapeOverlay />
            <div className="relative z-10 flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white bg-white font-bold text-fujing-btn shadow-sm">
                {previewMember.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate font-serif text-sm font-bold text-fujing-text">
                  {previewMember.name}
                </div>
                <div className="font-inter text-[11px] text-fujing-textSecondary">
                  ID {previewMember.memberNo}
                </div>
              </div>
            </div>
            <div className="relative z-10 text-center">
              <div className="text-[10px] text-fujing-textSecondary">本月个人销售</div>
              <div className="tabular-nums font-inter text-sm font-bold text-fujing-text">
                {formatRMCompact(previewMember.personalSalesSen)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMember(previewMember)}
              className="fujing-btn-gradient relative z-10 shrink-0 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-sm active:scale-95"
            >
              查看成员
            </button>
          </div>
        </div>
      )}

      {/* Member Detail Bottom Sheet */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-fujing-text/35 backdrop-blur-xs sm:items-center"
          onClick={() => setSelectedMember(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[28px] bg-white p-6 shadow-hero sm:rounded-[28px]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-light font-bold text-fujing-btn">
                  {selectedMember.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-lg font-bold text-fujing-text">
                      {selectedMember.name}
                    </h3>
                    <span className="rounded-full bg-fujing-goldLight px-2 py-0.5 text-xs font-semibold text-fujing-warning">
                      {selectedMember.tier}
                    </span>
                  </div>
                  <p className="text-xs text-fujing-textMuted">
                    会员编号 {selectedMember.memberNo} · 加入于 {selectedMember.joinedAt}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="关闭"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-fujing-surfaceSecondary text-fujing-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl bg-fujing-surfaceSecondary p-3">
                <div className="text-[11px] text-fujing-textMuted">本月个人销售</div>
                <div className="mt-1 tabular-nums font-inter text-sm font-bold text-fujing-text">
                  {formatRMCompact(selectedMember.personalSalesSen)}
                </div>
              </div>
              <div className="rounded-2xl bg-fujing-surfaceSecondary p-3">
                <div className="text-[11px] text-fujing-textMuted">本月团队销售</div>
                <div className="mt-1 tabular-nums font-inter text-sm font-bold text-fujing-btn">
                  {formatRMCompact(selectedMember.teamSalesSen)}
                </div>
              </div>
              <div className="rounded-2xl bg-fujing-surfaceSecondary p-3">
                <div className="text-[11px] text-fujing-textMuted">直属 / 团队</div>
                <div className="mt-1 tabular-nums font-inter text-sm font-bold text-fujing-text">
                  {selectedMember.directCount} / {selectedMember.totalSubCount}
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              {selectedMember.totalSubCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setExpandedIds((prev) => new Set(prev).add(selectedMember.id));
                    setViewMode("tree");
                    setSelectedMember(null);
                  }}
                  className="fujing-btn-gradient flex-1 rounded-2xl py-3 text-xs font-semibold text-white"
                >
                  <Users className="mr-1.5 inline h-4 w-4" />
                  展开其下属团队
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="rounded-2xl border border-fujing-border px-5 py-3 text-xs font-semibold text-fujing-textSecondary"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </MemberShell>
  );
}
