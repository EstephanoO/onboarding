import type { FlowOption } from "@/src/onboarding/types";

const PARTY_OPTIONS: FlowOption[] = [];
let partyOptionsPromise: Promise<FlowOption[]> | null = null;

export const getPartyOptionsCache = () => PARTY_OPTIONS;

export const loadPartyOptions = async (): Promise<FlowOption[]> => {
  if (PARTY_OPTIONS.length) {
    return PARTY_OPTIONS;
  }
  if (!partyOptionsPromise) {
    partyOptionsPromise = import("@/src/db/constants/partidos2").then((mod) =>
      mod.partidosData.items.map((party) => ({
        value: party.TxCodOp,
        label: party.TxDesOp,
        logoUrl: party.logoUrl,
      })),
    );
  }
  const options = await partyOptionsPromise;
  PARTY_OPTIONS.push(...options);
  return PARTY_OPTIONS;
};
