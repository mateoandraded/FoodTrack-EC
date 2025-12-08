import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    password2: "",
    first_name: "",
    last_name: "",
    age: "",
    weight: "",
    height: "",
    gender: "",
    goal_type: "",
    target_calories: "",
    target_protein: "",
    target_carbs: "",
    target_fats: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCardSelect = (key: string, value: string) => {
    setFormData({ ...formData, [key]: value });
  };

  // Validación de contraseña según requisitos de Django
  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres.";
    }
    if (/^\d+$/.test(password)) {
      return "La contraseña no puede ser completamente numérica.";
    }
    const commonPasswords = ['password', '12345678', 'qwerty123', 'abc12345', 'password123'];
    if (commonPasswords.includes(password.toLowerCase())) {
      return "Esta contraseña es muy común. Elige una más segura.";
    }
    return null;
  };

  const nextStep = () => {
    setError("");
    // Validaciones básicas por paso
    if (step === 1) {
      if (!formData.username || !formData.email || !formData.password || !formData.password2) {
        setError("Por favor completa todos los campos de la cuenta.");
        return;
      }
      if (formData.password !== formData.password2) {
        setError("Las contraseñas no coinciden.");
        return;
      }
      // Validar fortaleza de contraseña
      const passwordError = validatePassword(formData.password);
      if (passwordError) {
        setError(passwordError);
        return;
      }
      // Validar que la contraseña no sea similar al usuario/email
      if (formData.password.toLowerCase().includes(formData.username.toLowerCase()) ||
          formData.password.toLowerCase().includes(formData.email.split('@')[0].toLowerCase())) {
        setError("La contraseña es muy similar a tu usuario o email.");
        return;
      }
    }
    if (step === 2) {
      if (!formData.age || !formData.weight || !formData.height || !formData.gender) {
        setError("Necesitamos tus datos para calcular tus metas.");
        return;
      }
    }
    if (step === 3) {
      if (!formData.goal_type) {
        setError("Selecciona una meta para continuar.");
        return;
      }
    }
    setStep(step + 1);
  };

  const prevStep = () => {
    setError("");
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validación final antes de enviar
    if (!formData.goal_type) {
      setError("Por favor selecciona una meta antes de finalizar.");
      return;
    }

    setLoading(true);

    try {
      // Limpiar campos numéricos vacíos antes de enviar
      const payload: any = { ...formData };
      if (!payload.target_calories) delete payload.target_calories;
      if (!payload.target_protein) delete payload.target_protein;
      if (!payload.target_carbs) delete payload.target_carbs;
      if (!payload.target_fats) delete payload.target_fats;

      await register(payload);
      navigate("/login");
    } catch (err: any) {
      const msg =
        err.username?.[0] ||
        err.email?.[0] ||
        err.password?.[0] ||
        "Error al registrar cuenta.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
            <span className={step >= 1 ? "text-[#0033A0]" : ""}>Cuenta</span>
            <span className={step >= 2 ? "text-[#0033A0]" : ""}>Perfil</span>
            <span className={step >= 3 ? "text-[#0033A0]" : ""}>Metas</span>
            <span className={step >= 4 ? "text-[#0033A0]" : ""}>Personalizar</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0033A0] transition-all duration-300 ease-out"
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">
              {step === 1 && "Crea tu cuenta"}
              {step === 2 && "Datos Físicos"}
              {step === 3 && "¿Cuál es tu objetivo?"}
              {step === 4 && "Personalizar Metas (Opcional)"}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {step === 1 && "Empecemos por lo básico"}
              {step === 2 && "Para calcular tus requerimientos nutricionales"}
              {step === 3 && "Elijamos un plan adaptado a ti"}
              {step === 4 && "Ajusta los macros si tienes una dieta específica"}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm font-medium">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault(); // Siempre prevenir submit por Enter para evitar saltar pasos
              }
            }}
          >

            {/* STEP 1: ACCOUNT */}
            {step === 1 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Ej: fituser2024"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="********"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="password"
                      name="password2"
                      value={formData.password2}
                      onChange={handleChange}
                      placeholder="********"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: PROFILE */}
            {step === 2 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder="Tu nombre"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder="Tu apellido"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Edad</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      placeholder="Años"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Peso (lbs)</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleChange}
                      placeholder="Lbs"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Altura (cm)</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="number"
                      name="height"
                      value={formData.height}
                      onChange={handleChange}
                      placeholder="Cm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Género</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition bg-white"
                    >
                      <option value="">Seleccionar</option>
                      <option value="M">Masculino</option>
                      <option value="F">Femenino</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: GOALS */}
            {step === 3 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { id: 'loss', title: 'Bajar de Peso', desc: 'Déficit calórico moderado (-400 kcal)', icon: '🔥' },
                    { id: 'gain', title: 'Subir de Peso', desc: 'Superávit calórico controlado (+300 kcal)', icon: '💪' },
                    { id: 'maintain', title: 'Mantener Peso', desc: 'Equilibrio calórico saludable', icon: '⚖️' },
                    { id: 'diabetes', title: 'Controlar Azúcar', desc: 'Bajo en carbohidratos, ideal para cuidar tu nivel de azúcar', icon: '🩺' },
                  ].map((goal) => (
                    <div
                      key={goal.id}
                      onClick={() => handleCardSelect('goal_type', goal.id)}
                      className={`cursor-pointer p-4 rounded-xl border-2 transition-all duration-200 flex items-center space-x-4
                                    ${formData.goal_type === goal.id ? 'border-[#0033A0] bg-blue-50 ring-2 ring-[#4F7DDB]' : 'border-gray-200 hover:border-[#4F7DDB] hover:bg-gray-50'}
                                `}
                    >
                      <span className="text-3xl">{goal.icon}</span>
                      <div>
                        <h3 className="font-bold text-gray-800">{goal.title}</h3>
                        <p className="text-xs text-gray-600">{goal.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-xs text-[#0033A0] font-semibold hover:underline w-full text-center mt-4"
                >
                  Configurar metas manualmente (Opcional)
                </button>
              </div>
            )}

            {/* STEP 4: CUSTOM (OPTIONAL) */}
            {step === 4 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
                  <p className="text-sm text-yellow-700">
                    <strong>Nota:</strong> Si dejas esto en blanco, calcularemos tus metas automáticamente basándonos en tu peso, edad y objetivo seleccionado anteriormente.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Calorías Diarias</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="number"
                      name="target_calories"
                      value={formData.target_calories}
                      onChange={handleChange}
                      placeholder="Auto"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Proteínas (g)</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="number"
                      name="target_protein"
                      value={formData.target_protein}
                      onChange={handleChange}
                      placeholder="Auto"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Carbohidratos (g)</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="number"
                      name="target_carbs"
                      value={formData.target_carbs}
                      onChange={handleChange}
                      placeholder="Auto"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Grasas (g)</label>
                    <input
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-[#0033A0] focus:outline-none transition"
                      type="number"
                      name="target_fats"
                      value={formData.target_fats}
                      onChange={handleChange}
                      placeholder="Auto"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-8 pt-4 border-t border-gray-100">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-6 py-2.5 rounded-lg text-gray-600 font-medium hover:bg-gray-100 transition"
                >
                  Atrás
                </button>
              ) : (
                <Link to="/login" className="text-sm text-gray-500 hover:text-gray-800">
                  Volver al login
                </Link>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-8 py-2.5 bg-[#0033A0] text-white rounded-lg font-bold hover:bg-[#4F7DDB] transition shadow-lg"
                >
                  Siguiente
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-2.5 nature-gradient text-white rounded-lg font-bold hover:opacity-90 transition shadow-lg disabled:opacity-50"
                >
                  {loading ? 'Registrando...' : 'Finalizar Registro'}
                </button>
              )}
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
