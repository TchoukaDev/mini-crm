import { LEADS, type Lead, type LeadStatus, STATUS_ORDER } from "@/lib/mock-data";

// Simule la latence d'un vrai appel DB. À supprimer quand on branche Neon/Upstash.
const delay = () => new Promise((r) => setTimeout(r, 50));

export async function getLeads(params?: {
  status?: LeadStatus;
  search?: string;
}): Promise<Lead[]> {
  await delay();
  let results = [...LEADS];

  if (params?.status) {
    results = results.filter((l) => l.status === params.status);
  }

  if (params?.search) {
    const q = params.search.toLowerCase();
    results = results.filter(
      (l) =>
        l.firstName.toLowerCase().includes(q) ||
        l.lastName.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q)
    );
  }

  return results;
}

export async function getLeadById(id: string): Promise<Lead | null> {
  await delay();
  return LEADS.find((l) => l.id === id) ?? null;
}

export type KanbanData = {
  columns: {
    status: LeadStatus;
    leads: Lead[];
  }[];
};

export async function getLeadsKanban(): Promise<KanbanData> {
  await delay();
  const columns = STATUS_ORDER.map((status) => ({
    status,
    leads: LEADS.filter((l) => l.status === status),
  }));
  return { columns };
}
