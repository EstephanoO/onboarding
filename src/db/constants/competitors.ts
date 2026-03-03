export type CompetitorMetric = {
  label: string;
  value: number;
};

export type CompetitorProfile = {
  id: string;
  name: string;
  party: string;
  focus: string;
  socials: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
  };
  metrics: {
    growth: CompetitorMetric;
    reach: CompetitorMetric;
    sentiment: CompetitorMetric;
    engagement: CompetitorMetric;
  };
};

export type CompetitorSnapshot = {
  clientId: string;
  updatedAt: string;
  competitors: CompetitorProfile[];
};

export const competitorSnapshots: CompetitorSnapshot[] = [
  {
    clientId: "isaac-escobedo-2026",
    updatedAt: "2026-01-18T13:10:00.000Z",
    competitors: [
      {
        id: "contrincante-1",
        name: "Andrea Castillo",
        party: "Frente Territorio",
        focus: "Seguridad ciudadana",
        socials: {
          facebook: "https://facebook.com/andrea.castillo",
          instagram: "https://instagram.com/andrea.castillo",
          tiktok: "https://tiktok.com/@andrea.castillo",
        },
        metrics: {
          growth: { label: "Crecimiento", value: 18 },
          reach: { label: "Alcance", value: 74 },
          sentiment: { label: "Sentimiento", value: 62 },
          engagement: { label: "Engagement", value: 41 },
        },
      },
      {
        id: "contrincante-2",
        name: "Luis Aranda",
        party: "Renovacion Popular",
        focus: "Economia local",
        socials: {
          facebook: "https://facebook.com/luis.aranda",
          instagram: "https://instagram.com/luis.aranda",
          tiktok: "https://tiktok.com/@luis.aranda",
        },
        metrics: {
          growth: { label: "Crecimiento", value: 12 },
          reach: { label: "Alcance", value: 68 },
          sentiment: { label: "Sentimiento", value: 55 },
          engagement: { label: "Engagement", value: 37 },
        },
      },
      {
        id: "contrincante-3",
        name: "Mariana Vega",
        party: "Movimiento Verde",
        focus: "Educacion",
        socials: {
          facebook: "https://facebook.com/mariana.vega",
          instagram: "https://instagram.com/mariana.vega",
          tiktok: "https://tiktok.com/@mariana.vega",
        },
        metrics: {
          growth: { label: "Crecimiento", value: 9 },
          reach: { label: "Alcance", value: 61 },
          sentiment: { label: "Sentimiento", value: 71 },
          engagement: { label: "Engagement", value: 48 },
        },
      },
    ],
  },
  {
    clientId: "guillermo-aliaga-2026",
    updatedAt: "2026-01-18T13:10:00.000Z",
    competitors: [
      {
        id: "contrincante-4",
        name: "Jorge Paredes",
        party: "Somos Peru",
        focus: "Infraestructura",
        socials: {
          facebook: "https://facebook.com/jorge.paredes",
          instagram: "https://instagram.com/jorge.paredes",
          tiktok: "https://tiktok.com/@jorge.paredes",
        },
        metrics: {
          growth: { label: "Crecimiento", value: 15 },
          reach: { label: "Alcance", value: 70 },
          sentiment: { label: "Sentimiento", value: 58 },
          engagement: { label: "Engagement", value: 39 },
        },
      },
      {
        id: "contrincante-5",
        name: "Valeria Rojo",
        party: "Alianza Popular",
        focus: "Juventud",
        socials: {
          facebook: "https://facebook.com/valeria.rojo",
          instagram: "https://instagram.com/valeria.rojo",
          tiktok: "https://tiktok.com/@valeria.rojo",
        },
        metrics: {
          growth: { label: "Crecimiento", value: 21 },
          reach: { label: "Alcance", value: 76 },
          sentiment: { label: "Sentimiento", value: 64 },
          engagement: { label: "Engagement", value: 52 },
        },
      },
    ],
  },
];
