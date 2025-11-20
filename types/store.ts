import { User } from ".";

export type AuthState = {
    isAuthenticated: boolean;
    user: User | null;
    setUser: (user: User) => void;
    clearUser: () => void;
    setIsAuthenticated: (isAuthenticated: boolean) => void;
};
