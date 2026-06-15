const LOCAL_DEMO_ORIGIN = "http://localhost:3000";

function normalizeDomain(domain: string): string {
  return domain.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function originFromDomain(domain: string): string {
  const host = normalizeDomain(domain);
  const protocol = host.includes("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
  return `${protocol}://${host}`;
}

/** Host label shown before slug in wizard (e.g. localhost:3000). */
export function getPublicProposalHostLabel(customDomain?: string): string {
  if (typeof window !== "undefined") {
    return window.location.host;
  }

  return normalizeDomain(customDomain ?? "localhost:3000");
}

/** Full public URL for a published proposal page (`/{slug}` on this app). */
export function getPublicProposalUrl(slug: string, customDomain?: string): string {
  const cleanSlug = slug.replace(/^\//, "");

  if (typeof window !== "undefined") {
    return `${window.location.origin}/${cleanSlug}`;
  }

  if (customDomain) {
    return `${originFromDomain(customDomain)}/${cleanSlug}`;
  }

  return `${LOCAL_DEMO_ORIGIN}/${cleanSlug}`;
}
