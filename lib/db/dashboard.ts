import { LEADS } from "@/lib/mock-data";

const delay = () => new Promise((r) => setTimeout(r, 50));

export type Metric = {
  label: string;
  value: string;
  subLabel: string;
  trend: "up" | "down" | "neutral";
  trendValue: string;
};

export type ActivityItem = {
  id: string;
  type: "nouveau" | "status" | "proposition" | "gagne" | "perdu";
  leadName: string;
  company: string;
  description: string;
  date: string;
};

export async function getMetrics(): Promise<Metric[]> {
  await delay();

  const total = LEADS.length;
  const actifs = LEADS.filter(
    (l) => l.status !== "Gagné" && l.status !== "Perdu"
  ).length;
  const gagnes = LEADS.filter((l) => l.status === "Gagné").length;
  const perdus = LEADS.filter((l) => l.status === "Perdu").length;
  const clotures = gagnes + perdus;
  const tauxConversion = clotures > 0 ? Math.round((gagnes / clotures) * 100) : 0;

  const pipeline = LEADS.filter(
    (l) => l.status !== "Gagné" && l.status !== "Perdu"
  ).reduce((sum, l) => sum + l.value, 0);

  const nouveaux = LEADS.filter((l) => l.status === "Nouveau").length;

  return [
    {
      label: "Leads actifs",
      value: String(actifs),
      subLabel: `sur ${total} au total`,
      trend: "up",
      trendValue: "+3 ce mois",
    },
    {
      label: "Nouveaux leads",
      value: String(nouveaux),
      subLabel: "en attente de contact",
      trend: "up",
      trendValue: "+2 cette semaine",
    },
    {
      label: "Taux de conversion",
      value: `${tauxConversion}%`,
      subLabel: `${gagnes} gagnés / ${clotures} clôturés`,
      trend: tauxConversion >= 50 ? "up" : "down",
      trendValue: tauxConversion >= 50 ? "+5% vs mois dernier" : "-2% vs mois dernier",
    },
    {
      label: "Pipeline estimé",
      value: new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }).format(pipeline),
      subLabel: "valeur des leads en cours",
      trend: "up",
      trendValue: "+12% vs mois dernier",
    },
  ];
}

export async function getRecentActivity(): Promise<ActivityItem[]> {
  await delay();

  return [
    {
      id: "a1",
      type: "gagne",
      leadName: "François Chevalier",
      company: "Chevalier Conseil",
      description: "Contrat signé — 9 400 €",
      date: "Il y a 2 heures",
    },
    {
      id: "a2",
      type: "nouveau",
      leadName: "Olivier Denis",
      company: "Denis Conseil IT",
      description: "Nouveau lead entrant via le site",
      date: "Il y a 3 heures",
    },
    {
      id: "a3",
      type: "proposition",
      leadName: "Amandine Lemaire",
      company: "BeautyPro",
      description: "Proposition envoyée — 3 200 €",
      date: "Hier, 16h30",
    },
    {
      id: "a4",
      type: "status",
      leadName: "Hélène Blanc",
      company: "MedConsult",
      description: "Passé de Contacté à Qualifié",
      date: "Hier, 14h15",
    },
    {
      id: "a5",
      type: "nouveau",
      leadName: "Nathalie Rousseau",
      company: "Rousseau Transport",
      description: "Nouveau lead — salon logistique",
      date: "Hier, 11h00",
    },
    {
      id: "a6",
      type: "perdu",
      leadName: "Julien Mercier",
      company: "Agence Pixel",
      description: "Marqué Perdu — budget insuffisant",
      date: "Il y a 3 jours",
    },
    {
      id: "a7",
      type: "gagne",
      leadName: "Valérie Perrin",
      company: "Perrin Notaires",
      description: "Contrat signé — 13 800 €",
      date: "Il y a 5 jours",
    },
  ];
}
