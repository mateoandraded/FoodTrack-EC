import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    password2: "",
    first_name: "",
    last_name: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.password2) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);

    try {
      await register(formData);
      navigate("/login");
    } catch (err: any) {
      const msg =
        err.username?.[0] ||
        err.email?.[0] ||
        err.password?.[0] ||
        "Error al registrar";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col justify-center bg-white">
      <h1 className="text-center text-4xl">Crear Cuenta</h1>
      <h4 className="text-center text-gray-400 text-lg">
        Completa el formulario para registrarte
      </h4>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mx-4 mt-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="m-15">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="font-semibold mb-2">Usuario</label>
            <input
              className="rounded-md border-1 border-gray-400 p-2"
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Escriba su usuario"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-semibold mb-2">Email</label>
            <input
              className="rounded-md border-1 border-gray-400 p-2"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="correo@ejemplo.com"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex flex-col">
            <label className="font-semibold mb-2">Nombre</label>
            <input
              className="rounded-md border-1 border-gray-400 p-2"
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              placeholder="Nombre (opcional)"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-semibold mb-2">Apellido</label>
            <input
              className="rounded-md border-1 border-gray-400 p-2"
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              placeholder="Apellido (opcional)"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex flex-col">
            <label className="font-semibold mb-2">Contraseña</label>
            <input
              className="rounded-md border-1 border-gray-400 p-2"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Escriba su contraseña"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-semibold mb-2">Confirmar Contraseña</label>
            <input
              className="rounded-md border-1 border-gray-400 p-2"
              type="password"
              name="password2"
              value={formData.password2}
              onChange={handleChange}
              required
              placeholder="Confirme su contraseña"
            />
          </div>
        </div>

        <button
          className="p-4 border-1 mt-8 w-full bg-[#2284AB] text-white font-semibold rounded-xl cursor-pointer"
          type="submit"
          disabled={loading}
        >
          {loading ? "Cargando..." : "Registrarse"}
        </button>
      </form>

      <p className="text-center">
        ¿Ya tienes cuenta?{" "}
        <Link className="text-blue-500 font-semibold" to="/login">
          Inicia Sesión
        </Link>
      </p>
    </div>
  );
}
