import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from "react";

// Cache storage using AsyncStorage
interface CacheEntry {
    data: any[];
    timestamp: number;
    isLoading: boolean;
}

// Cache configuration
const CACHE_STALE_TIME = 5 * 60 * 1000; // 5 minutes default
const CACHE_PREFIX = '@elevest_cache_';

// Cache utility functions
const getCacheKey = (key: string): string => `${CACHE_PREFIX}${key}`;

const getCacheEntry = async (cacheKey: string): Promise<CacheEntry | null> => {
    try {
        const key = getCacheKey(cacheKey);
        const cached = await AsyncStorage.getItem(key);
        if (cached) {
            return JSON.parse(cached) as CacheEntry;
        }
        return null;
    } catch (error) {
        console.error("Error reading cache:", error);
        return null;
    }
};

const setCacheEntry = async (cacheKey: string, entry: CacheEntry): Promise<void> => {
    try {
        const key = getCacheKey(cacheKey);
        await AsyncStorage.setItem(key, JSON.stringify(entry));
    } catch (error) {
        console.error("Error writing cache:", error);
    }
};

const removeCacheEntry = async (cacheKey: string): Promise<void> => {
    try {
        const key = getCacheKey(cacheKey);
        await AsyncStorage.removeItem(key);
    } catch (error) {
        console.error("Error removing cache:", error);
    }
};

const clearAllCache = async (): Promise<void> => {
    try {
        const keys = await AsyncStorage.getAllKeys();
        const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX));
        await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
        console.error("Error clearing cache:", error);
    }
};

const isCacheValid = (entry: CacheEntry, staleTime: number): boolean => {
    return Date.now() - entry.timestamp <= staleTime;
};

interface UseGetDataOptions {
    onSuccess?: (data: any[]) => void;
    onError?: (error: Error) => void;
    enabled?: boolean;
    cacheKey?: string;
    staleTime?: number; // Time in ms before cache is considered stale
    refetchOnMount?: boolean; // Whether to refetch when component mounts
}

interface UseGetDataReturn {
    data: any[];
    isLoading: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

/**
 * Custom hook for fetching data from Firestore with AsyncStorage caching
 * Similar to TanStack Query's useQuery
 */
export const useGetData = (
    func: () => Promise<any[]>,
    options?: UseGetDataOptions
): UseGetDataReturn => {
    const {
        onSuccess,
        onError,
        enabled = true,
        cacheKey,
        staleTime = CACHE_STALE_TIME,
        refetchOnMount = false,
    } = options || {};

    const [data, setData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    
    // Use ref to store the function to avoid dependency issues
    const funcRef = useRef(func);
    const optionsRef = useRef(options);
    const isInitialMountRef = useRef(true);
    
    // Update refs when they change
    useEffect(() => {
        funcRef.current = func;
        optionsRef.current = options;
    }, [func, options]);

    // Load initial data from cache
    useEffect(() => {
        if (!cacheKey || !enabled) {
            setIsLoading(false);
            return;
        }

        const loadInitialCache = async () => {
            try {
                const cached = await getCacheEntry(cacheKey);
                if (cached && isCacheValid(cached, staleTime) && !refetchOnMount) {
                    setData(cached.data);
                    setIsLoading(false);
                    optionsRef.current?.onSuccess?.(cached.data);
                } else if (cached && isCacheValid(cached, staleTime) && refetchOnMount) {
                    // Show cached data immediately, but still fetch fresh data
                    setData(cached.data);
                    setIsLoading(true);
                } else {
                    // Cache is stale or doesn't exist, fetch new data
                    setIsLoading(true);
                }
            } catch (err) {
                console.error("Error loading initial cache:", err);
                setIsLoading(true);
            }
        };

        loadInitialCache();
    }, [cacheKey, enabled, staleTime, refetchOnMount]);

    const fetchData = useCallback(async () => {
        // If disabled, don't fetch
        if (!enabled) {
            setIsLoading(false);
            return;
        }

        // Check cache first
        if (cacheKey) {
            try {
                const cached = await getCacheEntry(cacheKey);
                if (cached && isCacheValid(cached, staleTime) && !refetchOnMount) {
                    setData(cached.data);
                    setIsLoading(false);
                    setError(null);
                    optionsRef.current?.onSuccess?.(cached.data);
                    return;
                }
            } catch (err) {
                console.error("Error checking cache:", err);
            }
        }

        // Set loading state
        setIsLoading(true);
        setError(null);

        try {
            const fetchedData = await funcRef.current();
            
            // Update cache if cacheKey is provided
            if (cacheKey) {
                await setCacheEntry(cacheKey, {
                    data: fetchedData,
                    timestamp: Date.now(),
                    isLoading: false,
                });
            }

            setData(fetchedData);
            setIsLoading(false);
            setError(null);
            optionsRef.current?.onSuccess?.(fetchedData);
        } catch (err) {
            console.error("Error fetching data:", err);
            const error = err as Error;
            setError(error);
            setIsLoading(false);
            optionsRef.current?.onError?.(error);
        }
    }, [enabled, cacheKey, staleTime, refetchOnMount]);

    useEffect(() => {
        // Skip on initial mount if we're loading from cache
        if (isInitialMountRef.current) {
            isInitialMountRef.current = false;
            // Initial cache load is handled in the first useEffect
            // Only fetch if cache is invalid or refetchOnMount is true
            if (cacheKey && enabled) {
                getCacheEntry(cacheKey).then(cached => {
                    if (!cached || !isCacheValid(cached, staleTime) || refetchOnMount) {
                        fetchData();
                    }
                });
            } else if (enabled) {
                fetchData();
            }
            return;
        }

        // Only fetch if enabled
        if (!enabled) {
            setIsLoading(false);
            return;
        }

        fetchData();
    }, [enabled, cacheKey, refetchOnMount, fetchData, staleTime]);

    return { data, isLoading, error, refetch: fetchData };
};

// Utility function to invalidate cache
export const invalidateCache = async (cacheKey: string): Promise<void> => {
    await removeCacheEntry(cacheKey);
};

// Utility function to clear all cache
export const clearCache = async (): Promise<void> => {
    await clearAllCache();
};

// Utility function to get cache entry (for external use)
export const getCachedData = async (cacheKey: string): Promise<CacheEntry | null> => {
    return await getCacheEntry(cacheKey);
};

export const useDataMutation = (
    func: CallableFunction,
    options?: { onSuccess?: (data: any[]) => void; onError?: (error: Error) => void }
) => {
    const [data, setData] = useState<any[]>([]);
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    
    const mutate = useCallback(async () => {
        try {
            setIsPending(true);
            const fetchedData = await func();
            setData(fetchedData);
            setIsPending(false);
            setError(null);
            options?.onSuccess?.(fetchedData);
        } catch (err) {
            console.error("Error mutating data:", err);
            setIsPending(false);
            setError(err as Error);
            options?.onError?.(err as Error);
        }
    }, [func, options]);

    return { data, isPending, error, mutate };
};