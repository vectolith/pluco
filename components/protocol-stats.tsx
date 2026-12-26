"use client";

import { useEffect, useState } from "react";
import { BASE_RPC_URL } from "@/lib/rpc";

const REGISTRY = process.env.NEXT_PUBLIC_VECTOLITH_REGISTRY || "";
const MARKETPLACE = process.env.NEXT_PUBLIC_VECTOLITH_MARKETPLACE || "";
const CHAIN_ID = 8453; // Base mainnet only
const RPC = BASE_RPC_URL;

const COLLECTION_COUNT = "0xd57f966b";
const LISTING_COUNT = "0xa9b07c26";

async function callCount(address: string, selector: string): Promise<number | null> {
  if (!address) return null;
  try {
    const res = await fetch(RPC, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_call",
        params: [{ to: address, data: selector }, "latest"],
      }),
    });
    const json = (await res.json()) as { result?: string };
    if (!json.result || json.result === "0x") return null;
    return Number(BigInt(json.result));
  } catch {
    return null;
  }
}

export function ProtocolStats() {
  const [collections, setCollections] = useState<number | null>(null);
  const [listings, setListings] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    Promise.all([callCount(REGISTRY, COLLECTION_COUNT), callCount(MARKETPLACE, LISTING_COUNT)]).then(([c, l]) => {
      if (!live) return;
      setCollections(c);
      setListings(l);
    });
    return () => {
      live = false;
    };
  }, []);

  const value = (n: number | null) => (n === null ? "—" : n.toLocaleString());

  const items = [
    { value: value(collections), label: "Collections registered" },
    { value: value(listings), label: "Listings created" },
    { value: "2.5%", label: "Marketplace fee on a sale, capped at 5%" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="lift card px-6 py-6 text-left sm:text-center">
          <p className="num text-[34px] font-semibold leading-none tracking-[-0.04em] sm:text-[40px]">
            {item.value}
          </p>
          <p className="mt-3 text-[11px] uppercase leading-5 tracking-[.18em] text-mute">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
