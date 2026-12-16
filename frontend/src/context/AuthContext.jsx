import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore login when the page is refreshed
    useEffect(() => {
        const restoreSession = async () => {
            const token = sessionStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const currentUser = await authService.getCurrentUser();
                setUser(currentUser);
            } catch (error) {
                sessionStorage.removeItem("token");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    const login = async (credentials) => {
        const result = await authService.login(credentials);

        if (!result.token) {
            throw new Error("Login response did not contain a token.");
        }

        sessionStorage.setItem("token", result.token);

        try {
            const currentUser = await authService.getCurrentUser();
            setUser(currentUser);
            return currentUser;
        } catch (error) {
            sessionStorage.removeItem("token");
            setUser(null);
            throw error;
        }
    };

    const register = async (userData) => {
        const result = await authService.register(userData);

        // Your current registration response also contains a token.
        if (result.token) {
            sessionStorage.setItem("token", result.token);

            try {
                const currentUser = await authService.getCurrentUser();
                setUser(currentUser);
                return currentUser;
            } catch (error) {
                sessionStorage.removeItem("token");
                setUser(null);
                throw error;
            }
        }

        return null;
    };

    const logout = () => {
        sessionStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
};
