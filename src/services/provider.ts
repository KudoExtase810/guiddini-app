import { api } from "@/lib/axios";
import type { Provider } from "@/types/api";

export async function getProvider(id: string): Promise<Provider> {
    const { data } = await api.get<Provider>(`/providers/${id}`);
    return data;
}
