"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/products/?q=${encodeURIComponent(q)}` : "/products/");
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex gap-2">
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="field"
        placeholder="Tìm sản phẩm, SKU hoặc nhu cầu..."
      />
      <button type="submit" className="btn-primary shrink-0">
        Tìm
      </button>
    </form>
  );
}
