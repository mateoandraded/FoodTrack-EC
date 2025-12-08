import { useState } from "react";
import { Link } from "react-router-dom";
import { auth } from "../services/api";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await auth.forgotPassword(email);
            setSuccess(true);
        } catch (err: any) {
            setError(err.detail || "Error al enviar el correo de recuperación");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
                <div className="max-w-md mx-auto w-full">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="text-center mb-5">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#0033A0] rounded-lg shadow mb-3">
                                <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h1 className="text-2xl font-semibold text-gray-800 mb-3">Correo enviado</h1>
                            <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-3">
                                <p className="text-sm text-gray-700 mb-1">
                                    Hemos enviado un correo a
                                </p>
                                <p className="text-base font-semibold text-[#0033A0] mb-1">{email}</p>
                                <p className="text-xs text-gray-600">
                                    con las instrucciones para recuperar tu contraseña.
                                </p>
                            </div>
                            <div className="bg-blue-50 border border-blue-200 rounded-md p-2.5 flex items-start space-x-2">
                                <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-xs text-blue-700 text-left">
                                    Si no lo recibes pronto, revisa tu carpeta de spam.
                                </p>
                            </div>
                        </div>
                        <Link
                            to="/login"
                            className="block w-full bg-[#0033A0] text-white font-medium py-2.5 rounded-md hover:bg-[#002080] transition text-center shadow-sm"
                        >
                            Volver al inicio de sesión
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
            <div className="max-w-md mx-auto w-full">
                {/* Logo/Icon Section */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-[#0033A0] rounded-lg shadow mb-3">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-semibold text-gray-800 mb-1">Recuperar contraseña</h1>
                    <p className="text-sm text-gray-600">
                        Ingresa tu correo para recibir instrucciones
                    </p>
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
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <span>Correo electrónico</span>
                            </label>
                            <input
                                className="w-full rounded-md border border-gray-300 p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 transition"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="correo@ejemplo.com"
                            />
                        </div>

                        <button
                            className="w-full bg-[#0033A0] text-white font-medium py-2.5 rounded-md hover:bg-[#002080] transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm mt-5"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center space-x-2">
                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Enviando...</span>
                                </span>
                            ) : 'Enviar instrucciones'}
                        </button>
                    </form>

                    <div className="text-center mt-5 pt-4 border-t border-gray-200">
                        <Link className="text-slate-700 font-medium hover:text-slate-900 transition inline-flex items-center space-x-1 text-sm" to="/login">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            <span>Volver al inicio</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
