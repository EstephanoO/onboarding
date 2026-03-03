"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { TaskCard } from "@/src/db/agenda/types";
import { useAdminAgendaBoard } from "@/src/onboarding/admin/hooks/useAdminAgendaBoard";
import { useAdminClients } from "@/src/onboarding/admin/hooks/useAdminClients";
import { useAdminSocialInsights } from "@/src/onboarding/admin/hooks/useAdminSocialInsights";
import { geohubCatalog } from "@/src/ui/admin/geohubCatalog";
import { cn } from "@/src/ui/cn";
import { labelMuted, metaMuted, surfaceTier2 } from "@/src/ui/tokens";

type SearchItem = {
  id: string;
  title: string;
  meta?: string;
  section: string;
  href?: string;
  onSelect?: () => void;
};

type SearchSection = {
  label: string;
  items: SearchItem[];
};

const normalizeText = (value: string) => value.toLowerCase().trim();

const matchesQuery = (query: string, values: Array<string | undefined | null>) => {
  const tokens = normalizeText(query)
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return false;
  const haystack = normalizeText(values.filter(Boolean).join(" "));
  return tokens.every((token) => haystack.includes(token));
};

const formatDate = (value?: string | null) => {
  if (!value) return "Sin fecha";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
  });
};

const resolveAgendaDate = (card: TaskCard) =>
  card.startAt ?? card.dueAt ?? card.date ?? null;

export function AdminGlobalSearch() {
  const router = useRouter();
  const { clients, activeClient, selectClient } = useAdminClients();
  const { board } = useAdminAgendaBoard(activeClient?.id);
  const { insights } = useAdminSocialInsights(activeClient?.id);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const sections = useMemo<SearchSection[]>(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const clientItems = clients
      .filter((client) =>
        matchesQuery(trimmed, [
          client.firstName,
          client.lastName,
          client.politicalParty,
          client.politicalRole,
          client.residence,
        ]),
      )
      .slice(0, 4)
      .map<SearchItem>((client) => ({
        id: client.id,
        title: `${client.firstName ?? ""} ${client.lastName ?? ""}`.trim() || "Cliente",
        meta: [client.politicalParty, client.politicalRole].filter(Boolean).join(" · "),
        section: "Clientes",
        href: "/dashboard/admin",
        onSelect: () => selectClient(client),
      }));

    const agendaCards = (board?.lists ?? []).flatMap((list) =>
      (list.cards ?? []).map((card) => ({
        card,
        listName: list.name,
      })),
    );
    const agendaItems = agendaCards
      .filter(({ card, listName }) =>
        matchesQuery(trimmed, [
          card.title,
          listName,
          card.objective ?? undefined,
          card.location ?? undefined,
          card.channel ?? undefined,
          ...(card.labels ?? []),
          ...(card.workers ?? []),
          ...(card.tags ?? []),
        ]),
      )
      .slice(0, 4)
      .map<SearchItem>(({ card, listName }) => ({
        id: card.id,
        title: card.title,
        meta: `${listName} · ${formatDate(resolveAgendaDate(card))}`,
        section: "Agenda",
        href: "/dashboard/admin/agenda",
      }));

    const navItems = insights.navCards
      .filter((card) => matchesQuery(trimmed, [card.title, card.detail, card.tag]))
      .slice(0, 3)
      .map<SearchItem>((card) => ({
        id: `nav-${card.key}`,
        title: card.title,
        meta: card.detail,
        section: "Social",
        href: `/dashboard/admin/social?panel=${card.key}`,
      }));

    const topicItems = insights.topics
      .filter((topic) => matchesQuery(trimmed, [topic.label]))
      .slice(0, 3)
      .map<SearchItem>((topic, index) => ({
        id: `topic-${index}`,
        title: topic.label,
        meta: `Tema · ${topic.value}`,
        section: "Social",
        href: "/dashboard/admin/social?panel=conversation",
      }));

    const actionItems = insights.actionItems
      .filter((item) => matchesQuery(trimmed, [item.title, item.detail, item.priority]))
      .slice(0, 3)
      .map<SearchItem>((item, index) => ({
        id: `action-${index}`,
        title: item.title,
        meta: `Accion · ${item.priority}`,
        section: "Social",
        href: "/dashboard/admin/social?panel=alerts",
      }));

    const competitorItems = insights.competitors
      .filter((item) => matchesQuery(trimmed, [item.name, item.topic]))
      .slice(0, 3)
      .map<SearchItem>((item, index) => ({
        id: `competitor-${index}`,
        title: item.name,
        meta: `Competidor · ${item.sentiment}`,
        section: "Social",
        href: "/dashboard/admin/social?panel=competitors",
      }));

    const socialItems = [...navItems, ...topicItems, ...actionItems, ...competitorItems].slice(0, 6);

    const geohubItems = geohubCatalog
      .filter((map) => matchesQuery(trimmed, [map.title, map.description]))
      .slice(0, 3)
      .map<SearchItem>((map) => ({
        id: map.id,
        title: map.title,
        meta: map.description,
        section: "GeoHub",
        href: "/dashboard/admin/geohub",
      }));

    return [
      { label: "Clientes", items: clientItems },
      { label: "Agenda", items: agendaItems },
      { label: "Social", items: socialItems },
      { label: "GeoHub", items: geohubItems },
    ].filter((section) => section.items.length > 0);
  }, [board?.lists, clients, insights, query, selectClient]);

  const totalResults = sections.reduce((total, section) => total + section.items.length, 0);
  const showResults = isOpen && query.trim().length > 0;

  const handleSelect = (item: SearchItem) => {
    if (item.onSelect) {
      item.onSelect();
    }
    if (item.href) {
      router.push(item.href);
    }
    setIsOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-2 text-sm text-foreground/70">
        <span className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          Buscar
        </span>
        <input
          type="search"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setIsOpen(false);
            }
          }}
          placeholder="Buscar en toda la operacion..."
          className="w-[220px] bg-transparent text-sm text-foreground/80 placeholder:text-muted-foreground focus:outline-none"
        />
      </div>
      {showResults ? (
        <div
          className={cn(
            surfaceTier2,
            "absolute left-0 top-full z-30 mt-2 w-[320px] p-3 text-xs text-foreground/70 shadow-[0_18px_40px_rgba(0,0,0,0.55)]",
          )}
        >
          <div className="flex items-center justify-between px-1">
            <p className={labelMuted}>Resultados</p>
            <span className={metaMuted}>{totalResults} items</span>
          </div>
          {sections.length ? (
            <div className="mt-2 space-y-3">
              {sections.map((section) => (
                <div key={section.label}>
                  <p className={cn(labelMuted, "px-1")}>{section.label}</p>
                  <div className="mt-1 space-y-1">
                    {section.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item)}
                        className="flex w-full items-start justify-between gap-2 rounded-xl border border-transparent px-2 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
                      >
                        <div>
                          <p className="text-[11px] text-foreground/80">{item.title}</p>
                          {item.meta ? (
                            <p className="text-[10px] text-muted-foreground">{item.meta}</p>
                          ) : null}
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-accent-blue">
                          Abrir
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-border/70 px-3 py-2 text-[11px] text-muted-foreground">
              Sin resultados para esta busqueda.
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
