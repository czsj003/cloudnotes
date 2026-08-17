import type {
    ApiSuccessResponse,
} from "../types/auth";
import type {
    DashboardData,
} from "../types/dashboard";
import {
    api,
} from "./axios";

export async function getDashboardRequest(
    signal?: AbortSignal,
): Promise<DashboardData> {
    const response = await api.get<
        ApiSuccessResponse<DashboardData>
    >(
        "/dashboard",
        {
            signal,
        },
    );

    return response.data.data;
}