"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { login as apiLogin } from "@/lib/api";
import { clearToken, decodeToken, getToken, isTokenExpired, setToken, type TokenPayload } from "@/lib/auth";

type AuthState = {
	user: TokenPayload | null;
	isLoading: boolean;
	login: (email: string, password: string) => Promise<void>;
	logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const router = useRouter();
	const [user, setUser] = useState<TokenPayload | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const token = getToken();
		if (token) {
			const payload = decodeToken(token);
			if (payload && !isTokenExpired(payload)) {
				setUser(payload);
			} else {
				clearToken();
			}
		}
		setIsLoading(false);
	}, []);

	const login = useCallback(async (email: string, password: string) => {
		const { token } = await apiLogin(email, password);
		setToken(token);
		setUser(decodeToken(token));
	}, []);

	const logout = useCallback(() => {
		clearToken();
		setUser(null);
		router.replace("/login");
	}, [router]);

	const value = useMemo(() => ({ user, isLoading, login, logout }), [user, isLoading, login, logout]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
	const context = useContext(AuthContext);
	if (!context) throw new Error("useAuth must be used within AuthProvider");
	return context;
}
