import { useRouter } from "expo-router";
import { signOut } from "@/util/auth";
import { useAuthStore } from "@/store";

/**
 * Custom hook for authentication actions
 */
export const useAuth = () => {
  const router = useRouter();
  const { clearUser, setIsAuthenticated } = useAuthStore();

  const handleSignOut = async () => {
    try {
      await signOut();
      clearUser();
      setIsAuthenticated(false);
      router.replace("/(auth)/login");
    } catch (error) {
      console.error("Sign out error:", error);
      throw error;
    }
  };

  return {
    signOut: handleSignOut,
  };
};

