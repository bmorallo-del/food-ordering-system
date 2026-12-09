
import { apiClient } from "./api";
import { CONFIG } from "./config";

export interface Position {
  id: number;
  title?: string;
  name?: string;
  description?: string;
  [key: string]: unknown;
}

export async function getPositions(): Promise<Position[]> {
  const response = await apiClient<
    Position[] | { data: Position[] }
  >(CONFIG.ENDPOINTS.POSITIONS, {
    method: "GET",
    requiresAuth: true,
  });

  return Array.isArray(response)
    ? response
    : response.data;
}
