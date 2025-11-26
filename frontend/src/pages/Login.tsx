import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [rememberSession, setRememberSession] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await login(username, password);
            navigate("/dashboard");
        } catch (err: any) {
            console.error("Error en login:", err);
            // Manejar diferentes tipos de errores
            if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
                setError("No se puede conectar con el servidor. Verifica que el backend esté corriendo.");
            } else if (err.detail) {
                setError(err.detail);
            } else if (err.message) {
                setError(err.message);
            } else {
                setError("Error al iniciar sesión");
            }
        } finally {
            setLoading(false);
        }
    }
    return (
        <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo/Icon Section */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-700 rounded-lg shadow mb-3">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-semibold text-gray-800 mb-1">Bienvenido de nuevo</h1>
                    <p className="text-sm text-gray-600">Ingresa tus credenciales</p>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-lg shadow p-6">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-md mb-4 flex items-start space-x-2">
                            <svg className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-xs">{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700 flex items-center space-x-1">
                                <svg className="w-3.5 h-3.5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span>Usuario</span>
                            </label>
                            <input
                                className="w-full rounded-md border border-gray-300 p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition"
                                type="text"
                                value={username}
                                onChange={(e)=>setUsername(e.target.value)}
                                required
                                placeholder="Tu usuario"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700 flex items-center space-x-1">
                                <svg className="w-3.5 h-3.5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                <span>Contraseña</span>
                            </label>
                            <input
                                className="w-full rounded-md border border-gray-300 p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition"
                                type="password"
                                value={password}
                                onChange={(e)=>setPassword(e.target.value)}
                                required
                                placeholder="Tu contraseña"
                            />
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1">
                            <label className="flex items-center space-x-1.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    id="remember"
                                    checked={rememberSession}
                                    onChange={(e) => setRememberSession(e.target.checked)}
                                    className="w-3.5 h-3.5 text-slate-600 border-gray-300 rounded focus:ring-slate-500"
                                />
                                <span className="text-gray-600">Recordar sesión</span>
                            </label>
                            <Link className="text-slate-700 font-medium hover:text-slate-900 transition" to="/forgot-password">
                                ¿Olvidaste tu contraseña?
                            </Link>
                        </div>

                        <button
                            className="w-full bg-slate-700 text-white font-medium py-2.5 rounded-md hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm mt-5"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center space-x-2">
                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Cargando...</span>
                                </span>
                            ) : 'Entrar'}
                        </button>
                    </form>
                </div>

                {/* Register Link */}
                <p className="text-center mt-5 text-sm text-gray-600">
                    ¿No tienes cuenta? <Link className="text-slate-700 font-semibold hover:text-slate-900 transition" to="/register">Regístrate aquí</Link>
                </p>
            </div>
        </div>
    )
};
