"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Users } from "lucide-react";
import { PersonTable } from "@/components/person/PersonTable";
import { PersonFilters } from "@/components/person/PersonFilters";
import { PersonCreateDialog } from "@/components/person/PersonCreateDialog";
import { usePeople } from "@/hooks/usePeople";

export default function PeoplePage() {
  const searchParams = useSearchParams();

  // État des filtres
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [gender, setGender] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("lastName");
  const [order, setOrder] = useState("asc");
  const [page, setPage] = useState(1);

  // Debounce de la recherche
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset à la page 1 quand on cherche
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page quand les filtres changent
  useEffect(() => {
    setPage(1);
  }, [gender, status, sort, order]);

  // Fetch des données
  const { people, pagination, isLoading, error, refetch, deletePerson } =
    usePeople({
      search: debouncedSearch,
      gender,
      status,
      sort,
      order,
      page,
      limit: 25,
    });

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-2.5">
            <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Personnes</h1>
            <p className="text-sm text-muted-foreground">
              Gérez les individus de votre arbre généalogique
            </p>
          </div>
        </div>

        <PersonCreateDialog onCreated={refetch} />
      </div>

      {/* Filtres */}
      <PersonFilters
        search={search}
        onSearchChange={setSearch}
        gender={gender}
        onGenderChange={setGender}
        status={status}
        onStatusChange={setStatus}
        sort={sort}
        onSortChange={setSort}
        order={order}
        onOrderChange={setOrder}
        total={pagination.total}
      />

      {/* Table */}
      <PersonTable
        people={people}
        pagination={pagination}
        isLoading={isLoading}
        error={error}
        onPageChange={setPage}
        onDelete={deletePerson}
      />
    </div>
  );
}