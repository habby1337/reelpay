"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";

type AsyncState<T> = {
	data: T | null;
	isLoading: boolean;
	error: string | null;
	reload: () => void;
	setData: React.Dispatch<React.SetStateAction<T | null>>;
};

export function useAsyncData<T>(fetcher: () => Promise<T>): AsyncState<T> {
	const [data, setData] = useState<T | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const fetcherRef = useRef(fetcher);
	fetcherRef.current = fetcher;

	const load = useCallback(async () => {
		setIsLoading(true);
		setError(null);
		try {
			setData(await fetcherRef.current());
		} catch (err) {
			setError(err instanceof ApiError ? err.message : "Failed to load data");
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		void load();
	}, [load]);

	return { data, isLoading, error, reload: load, setData };
}
