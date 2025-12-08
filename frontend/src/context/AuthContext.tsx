import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { auth } from '../services/api.ts';
import type { User } from '../services/index.ts';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (userData: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (data: Partial<User>) => Promise<void>;
}

interface RegisterData {
    username: string;
    email: string;
    password: string;
    password2: string;
    first_name?: string;
    last_name?: string;
    weight?: string; // string input from form
    height?: string;
    age?: string;
    city?: string;
    gender?: string;
    goal_type?: string;
    target_calories?: string;
    target_protein?: string;
    target_carbs?: string;
    target_fats?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            auth.getProfile()
                .then(({ data }) => setUser(data))
                .catch(() => localStorage.removeItem('token'))
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (username: string, password: string) => {
        const { data } = await auth.login({ username, password });
        localStorage.setItem('token', data.token);
        setUser(data.user);
    };

    const register = async (userData: RegisterData) => {
        const { data } = await auth.register(userData);
        localStorage.setItem('token', data.token);
        setUser(data.user);
    };

    const logout = async () => {
        try {
            await auth.logout();
        } catch (error) {
            // Ignoro si es que el token ya expiró
        }
        localStorage.removeItem('token');
        setUser(null);
    };

    const updateUser = async (data: Partial<User>) => {
        const { data: updatedUser } = await auth.updateProfile(data);
        setUser(updatedUser);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe usarse dentro de AuthProvider');
    }
    return context;
}
