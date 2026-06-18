import api from "./axios";

import type {
    LoginRequest,
    AuthResponse
} from "../types/auth";

export const login = async (
    request: LoginRequest
) => {

    const response =
        await api.post<AuthResponse>(
            "/auth/login",
            request
        );

    return response.data;
};

