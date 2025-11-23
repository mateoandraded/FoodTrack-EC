import { use, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await login(username, password)
            navigate("dashboard")
        } catch (err: any) {
            setError(err.detail || "Error al iniciar sesión")
        } finally {
            setLoading(false)
        }
    }
    return (
        <div className="login-container">
            <h1>Iniciar Sesión</h1>
            {error && <p className="error"> {error} </p>}
            <form onSubmit={handleSubmit}>
                <div> 
                    <label>Usuario</label>
                    <input type="text" value={username} onChange={(e)=>setUsername(e.target.value)} required />
                </div>
                <div>
                    <label >Contraseña</label>
                    <input type="password" 
                    value={password}
                    onChange={(e)=>setPassword(e.target.value)} required/>
                </div>
                <button type="submit" disabled={loading}>
                    {loading ? "Cargando... ": 'Entrar'}
                </button>
            </form>
            <p>
                ¿No tienes cuenta? <Link to="/register">Registrate</Link>
            </p>
        </div>
    )
};
