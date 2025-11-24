import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { analytics } from "../services/api";
import type { DailyStats } from "../services/index";

type NavOption = "home" | "estadisticas" | "foto" | "platos" | "historial";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState<NavOption>("home");
  const [todayStats, setTodayStats] = useState<DailyStats | null>(null);
  const [loading, setLoading] = useState(true);

  const dailyGoals = {
    calories: 2000,
    protein: 150,
    carbs: 250,
    fats: 65,
  };

  useEffect(() => {
    loadTodayStats();
  }, []);

  const loadTodayStats = async () => {
    try {
      const { data } = await analytics.getToday();
      setTodayStats(data);
    } catch (error) {
      console.error("Error al cargar estadísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePercentage = (current: number, goal: number) => {
    return Math.min((current / goal) * 100, 100);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      navigate("/login");
    }
  };

  const nutritionTips = [
    "Bebe al menos 8 vasos de agua al día para mantenerte hidratado",
    "Incluye proteínas en cada comida para mantener la saciedad",
    "Come 5 porciones de frutas y verduras diarias",
    "Evita los alimentos procesados y prefiere comida natural",
    "Planifica tus comidas con anticipación para evitar decisiones impulsivas",
  ];

  const suggestedMeals = [
    { time: "Desayuno (7:00 AM)", meal: "Avena con frutas y frutos secos", calories: 350 },
    { time: "Media Mañana (10:00 AM)", meal: "Yogurt griego con miel", calories: 150 },
    { time: "Almuerzo (1:00 PM)", meal: "Pollo a la plancha con ensalada y arroz integral", calories: 550 },
    { time: "Merienda (4:00 PM)", meal: "Frutas frescas y almendras", calories: 200 },
    { time: "Cena (7:00 PM)", meal: "Pescado al horno con vegetales", calories: 450 },
  ];

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <p className="text-xl text-gray-600">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-[#2284AB] text-white p-6 shadow-md flex items-start">
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Hola, {user?.first_name || user?.username}!</h1>
          <p className="text-sm opacity-90">Bienvenido a tu panel nutricional</p>
        </div>
        <button
          onClick={handleLogout}
          className="border-1 p-2 rounded ml-auto cursor-pointer hover:bg-blue-300 transition-colors"
        >
          Cerrar sesión
        </button>
      </div>

      {/* Contenido Principal */}
      <div className="flex-1 overflow-y-auto pb-20">
        {activeNav === "home" && (
          <div className="p-4 space-y-6">
            {/* Meta Diaria */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Meta Diaria</h2>
              <div className="space-y-4">
                {/* Calorías */}
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-gray-700">Calorías</span>
                    <span className="text-sm text-gray-600">
                      {todayStats?.total_calories || 0} / {dailyGoals.calories} kcal
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-[#2284AB] h-3 rounded-full transition-all duration-300"
                      style={{
                        width: `${calculatePercentage(
                          todayStats?.total_calories || 0,
                          dailyGoals.calories
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Proteínas */}
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-gray-700">Proteínas</span>
                    <span className="text-sm text-gray-600">
                      {todayStats?.total_protein || 0} / {dailyGoals.protein} g
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-red-500 h-3 rounded-full transition-all duration-300"
                      style={{
                        width: `${calculatePercentage(
                          todayStats?.total_protein || 0,
                          dailyGoals.protein
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Carbohidratos */}
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-gray-700">Carbohidratos</span>
                    <span className="text-sm text-gray-600">
                      {todayStats?.total_carbs || 0} / {dailyGoals.carbs} g
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-yellow-500 h-3 rounded-full transition-all duration-300"
                      style={{
                        width: `${calculatePercentage(
                          todayStats?.total_carbs || 0,
                          dailyGoals.carbs
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Grasas */}
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-gray-700">Grasas</span>
                    <span className="text-sm text-gray-600">
                      {todayStats?.total_fats || 0} / {dailyGoals.fats} g
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-orange-500 h-3 rounded-full transition-all duration-300"
                      style={{
                        width: `${calculatePercentage(
                          todayStats?.total_fats || 0,
                          dailyGoals.fats
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Plan Sugerido */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Plan Sugerido del Día</h2>
              <div className="space-y-3">
                {suggestedMeals.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-gray-800">{item.time}</p>
                      <p className="text-sm text-gray-600">{item.meal}</p>
                    </div>
                    <span className="text-sm font-semibold text-[#2284AB]">{item.calories} kcal</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Consejos de Nutrición */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Consejos de Nutrición</h2>
              <div className="space-y-3">
                {nutritionTips.map((tip, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="shrink-0 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold mt-0.5">

                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeNav === "estadisticas" && (
          <div className="p-4">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Estadísticas</h2>
              <p className="text-gray-600">Sección de estadísticas (próximamente)</p>
            </div>
          </div>
        )}

        {activeNav === "foto" && (
          <div className="p-4">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Tomar Foto</h2>
              <p className="text-gray-600">Funcionalidad de cámara (próximamente)</p>
            </div>
          </div>
        )}

        {activeNav === "platos" && (
          <div className="p-4">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Platos</h2>
              <p className="text-gray-600">Catálogo de platos (próximamente)</p>
            </div>
          </div>
        )}

        {activeNav === "historial" && (
          <div className="p-4">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Historial</h2>
              <p className="text-gray-600">Historial de comidas (próximamente)</p>
            </div>
          </div>
        )}
      </div>


      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="flex justify-around items-center h-16">
          {/* Home */}
          <button
            onClick={() => setActiveNav("home")}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${activeNav === "home" ? "text-[#2284AB]" : "text-gray-400"
              }`}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span className="text-xs mt-1">Home</span>
          </button>

          {/* Estadísticas */}
          <button
            onClick={() => setActiveNav("estadisticas")}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${activeNav === "estadisticas" ? "text-[#2284AB]" : "text-gray-400"
              }`}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            <span className="text-xs mt-1">Estadísticas</span>
          </button>

          {/* Tomar Foto - Botón Central Grande */}
          <button
            onClick={() => setActiveNav("foto")}
            className={`flex flex-col items-center justify-center -mt-8 transition-colors ${activeNav === "foto" ? "text-white" : "text-white"
              }`}
          >
            <div className="bg-[#2284AB] rounded-full p-4 shadow-lg">
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
          </button>

          {/* Platos */}
          <button
            onClick={() => setActiveNav("platos")}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${activeNav === "platos" ? "text-[#2284AB]" : "text-gray-400"
              }`}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <span className="text-xs mt-1">Platos</span>
          </button>

          {/* Historial */}
          <button
            onClick={() => setActiveNav("historial")}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${activeNav === "historial" ? "text-[#2284AB]" : "text-gray-400"
              }`}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-xs mt-1">Historial</span>
          </button>
        </div>
      </div>
    </div>
  );
}
