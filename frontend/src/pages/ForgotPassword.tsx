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
            <div className="h-screen flex flex-col justify-center bg-white px-4">
                <div className="max-w-md mx-auto w-full">
                    <div className="text-center mb-8">
                        <svg
                            className="mx-auto h-16 w-16 text-green-500 mb-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        <h1 className="text-3xl font-bold mb-4">Correo enviado</h1>
                        <p className="text-gray-600 mb-2">
                            Hemos enviado un correo electrónico a <strong>{email}</strong> con las instrucciones para recuperar tu contraseña.
                        </p>
                        <p className="text-gray-500 text-sm mt-4">
                            Si no recibes el correo en los próximos minutos, revisa tu carpeta de spam.
                        </p>
                    </div>
                    <div className="text-center">
                        <Link
                            to="/login"
                            className="inline-block p-4 w-full bg-[#2284AB] text-white font-semibold rounded-xl hover:bg-[#1a6a8a] transition-colors"
                        >
                            Volver al inicio de sesion
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col justify-center bg-white px-4">
            <div className="max-w-md mx-auto w-full">
                <h1 className="text-center text-4xl mb-2">Recuperar contraseña</h1>
                <h4 className="text-center text-gray-400 text-lg mb-8">
                    Ingresa tu correo electrónico y te enviaremos instrucciones para restablecer tu contraseña
                </h4>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="flex flex-col mb-6">
                        <label className="font-semibold mb-2">Correo electrónico</label>
                        <input
                            className="rounded-md border-1 border-gray-400 p-2"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="correo@ejemplo.com"
                        />
                    </div>

                    <button
                        className="p-4 border-1 w-full bg-[#2284AB] text-white font-semibold rounded-xl cursor-pointer hover:bg-[#1a6a8a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Enviando..." : "Enviar instrucciones"}
                    </button>
                </form>

                <div className="text-center mt-6">
                    <Link className="text-[#2284AB] font-semibold hover:underline" to="/login">
                        Volver al inicio de sesión
                    </Link>
                </div>
            </div>
        </div>
    );
}
