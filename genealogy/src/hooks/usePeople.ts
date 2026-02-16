"use client";

import { useState, useEffect, useCallback } from "react";
import type { PersonSummary, PaginationInfo } from "@/types";

interface UsePeopleParams {
  search?: string;
  gender?: string;
  status?: string;
  sort?: string;
  order?: string;
  page?: number;
  limit?: number;
}

interface UsePeopleReturn {
  people: PersonSummary[];
  pagination: PaginationInfo;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  deletePerson: (id: string) => Promise<boolean>;
}

export function usePeople(params: UsePeopleParams = {}): UsePeopleReturn {
  const [people, setPeople] = useState<PersonSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPeople = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const searchParams = new URLSearchParams();

      if (params.search) searchParams.set("search", params.search);
      if (params.gender && params.gender !== "all")
        searchParams.set("gender", params.gender);
      if (params.status && params.status !== "all")
        searchParams.set("status", params.status);
      if (params.sort) searchParams.set("sort", params.sort);
      if (params.order) searchParams.set("order", params.order);
      if (params.page) searchParams.set("page", params.page.toString());
      if (params.limit) searchParams.set("limit", params.limit.toString());

      const response = await fetch(`/api/people?${searchParams.toString()}`);

      if (!response.ok) {
        throw new Error(`Erreur ${response.status}`);
      }

      const json = await response.json();
      setPeople(json.data);
      setPagination(json.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      setPeople([]);
    } finally {
      setIsLoading(false);
    }
  }, [
    params.search,
    params.gender,
    params.status,
    params.sort,
    params.order,
    params.page,
    params.limit,
  ]);

  useEffect(() => {
    fetchPeople();
  }, [fetchPeople]);

  const deletePerson = async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/people/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la suppression");
      }

      // Recharger la liste
      await fetchPeople();
      return true;
    } catch {
      return false;
    }
  };

  return {
    people,
    pagination,
    isLoading,
    error,
    refetch: fetchPeople,
    deletePerson,
  };
}