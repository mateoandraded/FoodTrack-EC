import { use, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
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
            setError(err.detail || err.message || "Error al iniciar sesión");
        } finally {
            setLoading(false);
        }
    }
    return (
        <div className=" h-screen flex flex-col justify-center bg-white ">
            <h1 className="text-center text-4xl">Bienvenido de nuevo</h1>
            <h4 className="text-center text-gray-400 text-lg">Ingrese tu usuario y contraseña para acceder a tu cuenta</h4>
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mx-4 mt-4">
                    {error}
                </div>
            )}
            <form onSubmit={handleSubmit} className="m-15" >
                <div className="flex flex-col"> 
                    <label className="font-semibold mb-2" >Usuario</label>
                    <input className="rounded-md border-1 border-gray-400 p-2 " type="text" value={username} onChange={(e)=>setUsername(e.target.value)} required placeholder="Escriba su usuario" />
                </div>
                <div className="flex flex-col">
                    <label className="font-semibold  mt-2 mb-2" >Contraseña</label>
                    <input className="rounded-md border-1 border-gray-400 p-2 " type="password" 
                    value={password}
                    onChange={(e)=>setPassword(e.target.value)} required placeholder="Escriba su contraseña"/>
                </div>
                <div className="flex justify-between mt-4">
                    <div>
                        <input type="checkbox" id="remember" checked={rememberSession} onChange={(e) => setRememberSession(e.target.checked)} /> 
                        <label className=" font-semibold" htmlFor="remember"> Recordar sesión</label>
                    </div>
                    <div>
                        <Link className="font-semibold" to="/forgot-password" >Olvidaste tu contraseña?</Link>
                    </div>
                </div>

                <button className="p-4 border-1 mt-8 w-full bg-[#2284AB] text-white font-semibold rounded-xl cursor-pointer " type="submit" disabled={loading}>
                    {loading ? "Cargando... ": 'Entrar'}
                </button>
            </form>
            <p className="text-center">
                ¿No tienes cuenta? <Link className="text-blue-500 font-semibold" to="/register">Registrate</Link>
            </p>
        </div>
    )
};
