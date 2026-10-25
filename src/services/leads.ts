// services/leads.ts
import { recovenApi } from "./api";
import type { LeadFormData, LeadResponse } from "../types/lead";

/**
 * Envía un lead al backend
 */
export async function sendLead(data: LeadFormData): Promise<LeadResponse> {
  return recovenApi.post<LeadResponse>("/leads/send-lead", data);
}
