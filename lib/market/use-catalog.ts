"use client";

import { useEffect, useState } from "react";
import { Catalog, loadCatalog } from "./catalog";

type CatalogState = {
  loading: boolean;
  catalog: Catalog | null;
  error: string | null;
};

/**
 * One shared read of the catalog per page. Kept as a hook rather than a context
 * because every surface that needs it is a whole route, not a widget.
 */
export function useCatalog(limit = 220): CatalogState {
  const [state, setState] = useState<CatalogState>({ loading: true, catalog: null, error: null });

  useEffect(() => {
    let live = true;
    loadCatalog(limit)
      .then((catalog) => {
        if (!live) return;
        setState({ loading: false, catalog, error: catalog.error });
      })
      .catch((err: unknown) => {
        if (!live) return;
        const message = err instanceof Error ? err.message : "The catalog could not be read.";
        setState({ loading: false, catalog: null, error: message });
      });
    return () => {
      live = false;
    };
  }, [limit]);

  return state;
}
