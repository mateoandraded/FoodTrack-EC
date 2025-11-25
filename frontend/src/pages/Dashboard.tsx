import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { analytics, meals } from "../services/api";
import type { DailyStats, WeeklyStats, MonthlyStats, NutritionSummary } from "../services/index";
import CameraCapture from "../components/CameraCapture";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

type NavOption = "home" | "estadisticas" | "foto" | "platos" | "historial";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState<NavOption>("home");
  const [todayStats, setTodayStats] = useState<DailyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Estados para estadísticas
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats | null>(null);
  const [nutritionSummary, setNutritionSummary] = useState<NutritionSummary | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsPeriod, setStatsPeriod] = useState<"week" | "month">("week");
  const [usingMockData, setUsingMockData] = useState(false);

  const dailyGoals = {
    calories: 2000,
    protein: 150,
    carbs: 250,
    fats: 65,
  };

  useEffect(() => {
    loadTodayStats();
  }, []);

  useEffect(() => {
    if (activeNav === "estadisticas") {
      loadStatistics();
    }
  }, [activeNav, statsPeriod]);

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

  const loadStatistics = async () => {
    setStatsLoading(true);
    try {
      const [weekData, monthData, summaryData] = await Promise.all([
        analytics.getWeek(),
        analytics.getMonth(),
        analytics.getSummary(),
      ]);

      setWeeklyStats(weekData.data);
      setMonthlyStats(monthData.data);
      setNutritionSummary(summaryData.data);
      setUsingMockData(false);
    } catch (error) {
      console.error("Error al cargar estadísticas:", error);
      // Usar datos de ejemplo si falla la carga
      loadMockStatistics();
    } finally {
      setStatsLoading(false);
    }
  };

  const loadMockStatistics = () => {
    // Generar datos de ejemplo para la última semana
    const today = new Date();
    const mockWeeklyStats: WeeklyStats = {
      period: "Última Semana",
      daily_stats: Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today);
        date.setDate(date.getDate() - (6 - i));
        return {
          date: date.toISOString().split('T')[0],
          total_meals: Math.floor(Math.random() * 2) + 2,
          total_calories: Math.floor(Math.random() * 500) + 1500,
          total_protein: Math.floor(Math.random() * 40) + 80,
          total_carbs: Math.floor(Math.random() * 80) + 150,
          total_fats: Math.floor(Math.random() * 30) + 40,
          meal_distribution: {},
        };
      }),
      averages: {
        avg_calories: 1750,
        avg_protein: 95,
        avg_carbs: 185,
        avg_fats: 55,
        avg_meals: 3.5,
      },
      totals: {
        total_calories: 12250,
        total_protein: 665,
        total_carbs: 1295,
        total_fats: 385,
        total_meals: 24,
      },
    };

    // Generar datos de ejemplo para el último mes
    const mockMonthlyStats: MonthlyStats = {
      period: "Último Mes",
      daily_stats: Array.from({ length: 30 }, (_, i) => {
        const date = new Date(today);
        date.setDate(date.getDate() - (29 - i));
        return {
          date: date.toISOString().split('T')[0],
          total_meals: Math.floor(Math.random() * 2) + 2,
          total_calories: Math.floor(Math.random() * 600) + 1400,
          total_protein: Math.floor(Math.random() * 50) + 70,
          total_carbs: Math.floor(Math.random() * 100) + 140,
          total_fats: Math.floor(Math.random() * 35) + 35,
          meal_distribution: {},
        };
      }),
      summary: {
        total_calories: 52500,
        total_protein: 2850,
        total_carbs: 5700,
        total_fats: 1575,
        total_meals: 105,
        avg_calories: 1750,
        avg_protein: 95,
        avg_carbs: 190,
        avg_fats: 52.5,
      },
    };

    // Resumen nutricional de ejemplo
    const mockNutritionSummary: NutritionSummary = {
      today: {
        meals: 2,
        calories: 1450,
        protein: 85,
        carbs: 175,
        fats: 48,
      },
      week: {
        meals: 24,
        calories: 12250,
        avg_daily_calories: 1750,
      },
      total: {
        meals_recorded: 150,
        days_tracked: 45,
      },
    };

    setWeeklyStats(mockWeeklyStats);
    setMonthlyStats(mockMonthlyStats);
    setNutritionSummary(mockNutritionSummary);
    setUsingMockData(true);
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

  const handleImageCapture = async (imageFile: File) => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('timestamp', new Date().toISOString());

      const response = await meals.uploadImage(formData);

      console.log('Imagen subida exitosamente:', response.data);

      await loadTodayStats();

      alert('¡Foto analizada exitosamente! Se detectaron los nutrientes de tu comida.');
    } catch (error) {
      console.error('Error al subir imagen:', error);
      alert('Error al procesar la imagen. Por favor intenta de nuevo.');
    } finally {
      setUploadingImage(false);
      setShowCamera(false);
    }
  };

  const handleGallerySelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleImageCapture(file);
    } else if (file) {
      alert('Por favor selecciona un archivo de imagen válido.');
    }
    // Limpiar el input para permitir seleccionar la misma imagen de nuevo
    event.target.value = '';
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
          <div className="p-4 space-y-4">
            {/* Toggle de Período */}
            <div className="bg-white rounded-xl shadow-md p-4">
              <div className="flex space-x-2 mb-3">
                <button
                  onClick={() => setStatsPeriod("week")}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
                    statsPeriod === "week"
                      ? "bg-[#2284AB] text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  Última Semana
                </button>
                <button
                  onClick={() => setStatsPeriod("month")}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
                    statsPeriod === "month"
                      ? "bg-[#2284AB] text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  Último Mes
                </button>
              </div>

              {/* Botón para cargar datos de ejemplo */}
              {(!weeklyStats || !monthlyStats || !nutritionSummary) && (
                <button
                  onClick={loadMockStatistics}
                  className="w-full py-2 px-4 bg-purple-100 text-purple-700 rounded-lg font-medium hover:bg-purple-200 transition-colors text-sm flex items-center justify-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>Ver Datos de Ejemplo</span>
                </button>
              )}
            </div>

            {statsLoading ? (
              <div className="bg-white rounded-xl shadow-md p-12 flex items-center justify-center">
                <div className="text-center">
                  <svg className="animate-spin h-8 w-8 mx-auto text-[#2284AB]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p className="mt-3 text-gray-600">Cargando estadísticas...</p>
                </div>
              </div>
            ) : !weeklyStats || !monthlyStats || !nutritionSummary ? (
              <div className="bg-white rounded-xl shadow-md p-12">
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">No hay estadísticas aún</h3>
                  <p className="text-gray-600 mb-4">
                    Comienza a registrar tus comidas para ver gráficos y análisis detallados de tu nutrición.
                  </p>
                  <button
                    onClick={loadMockStatistics}
                    className="inline-flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Ver Datos de Ejemplo</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Aviso de datos de ejemplo */}
                {usingMockData && (
                  <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 flex items-start space-x-3">
                    <svg className="w-5 h-5 text-purple-600 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-sm font-semibold text-purple-800">Visualizando Datos de Ejemplo</p>
                      <p className="text-xs text-purple-700 mt-1">
                        Estos son datos de muestra. Registra tus comidas para ver tus estadísticas reales.
                      </p>
                    </div>
                  </div>
                )}

                {/* Resumen General */}
                {nutritionSummary && (
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Resumen General</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-blue-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Total Comidas</p>
                        <p className="text-2xl font-bold text-[#2284AB]">{nutritionSummary.total.meals_recorded}</p>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Días Rastreados</p>
                        <p className="text-2xl font-bold text-green-600">{nutritionSummary.total.days_tracked}</p>
                      </div>
                      <div className="bg-orange-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Calorías Hoy</p>
                        <p className="text-2xl font-bold text-orange-600">{nutritionSummary.today.calories}</p>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Promedio Semanal</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {Math.round(nutritionSummary.week.avg_daily_calories)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Gráfico de Calorías por Día */}
                {statsPeriod === "week" && weeklyStats && (
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Calorías - Última Semana</h2>
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={weeklyStats.daily_stats}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(date) => {
                            const d = new Date(date);
                            return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
                          }}
                        />
                        <YAxis />
                        <Tooltip
                          formatter={(value: number) => [`${value} kcal`, "Calorías"]}
                          labelFormatter={(date) => {
                            const d = new Date(date as string);
                            return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="total_calories"
                          stroke="#2284AB"
                          strokeWidth={2}
                          name="Calorías"
                          dot={{ fill: '#2284AB', r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        Promedio: <span className="font-bold text-[#2284AB]">{Math.round(weeklyStats.averages.avg_calories)} kcal/día</span>
                      </p>
                    </div>
                  </div>
                )}

                {statsPeriod === "month" && monthlyStats && (
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Calorías - Último Mes</h2>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={monthlyStats.daily_stats}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(date) => {
                            const d = new Date(date);
                            return d.getDate().toString();
                          }}
                        />
                        <YAxis />
                        <Tooltip
                          formatter={(value: number) => [`${value} kcal`, "Calorías"]}
                          labelFormatter={(date) => {
                            const d = new Date(date as string);
                            return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
                          }}
                        />
                        <Legend />
                        <Bar dataKey="total_calories" fill="#2284AB" name="Calorías" />
                      </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        Promedio: <span className="font-bold text-[#2284AB]">{Math.round(monthlyStats.summary.avg_calories)} kcal/día</span>
                      </p>
                    </div>
                  </div>
                )}

                {/* Distribución de Macronutrientes */}
                {statsPeriod === "week" && weeklyStats && (
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Macronutrientes - Semana</h2>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: "Proteínas", value: weeklyStats.totals.total_protein, color: "#EF4444" },
                            { name: "Carbohidratos", value: weeklyStats.totals.total_carbs, color: "#F59E0B" },
                            { name: "Grasas", value: weeklyStats.totals.total_fats, color: "#10B981" },
                          ]}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {[
                            { name: "Proteínas", value: weeklyStats.totals.total_protein, color: "#EF4444" },
                            { name: "Carbohidratos", value: weeklyStats.totals.total_carbs, color: "#F59E0B" },
                            { name: "Grasas", value: weeklyStats.totals.total_fats, color: "#10B981" },
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `${value}g`} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <div className="text-center">
                        <div className="w-4 h-4 bg-red-500 rounded-full mx-auto mb-1"></div>
                        <p className="text-xs text-gray-600">Proteínas</p>
                        <p className="text-sm font-bold">{weeklyStats.totals.total_protein}g</p>
                      </div>
                      <div className="text-center">
                        <div className="w-4 h-4 bg-yellow-500 rounded-full mx-auto mb-1"></div>
                        <p className="text-xs text-gray-600">Carbohidratos</p>
                        <p className="text-sm font-bold">{weeklyStats.totals.total_carbs}g</p>
                      </div>
                      <div className="text-center">
                        <div className="w-4 h-4 bg-green-500 rounded-full mx-auto mb-1"></div>
                        <p className="text-xs text-gray-600">Grasas</p>
                        <p className="text-sm font-bold">{weeklyStats.totals.total_fats}g</p>
                      </div>
                    </div>
                  </div>
                )}

                {statsPeriod === "month" && monthlyStats && (
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Macronutrientes - Mes</h2>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: "Proteínas", value: monthlyStats.summary.total_protein, color: "#EF4444" },
                            { name: "Carbohidratos", value: monthlyStats.summary.total_carbs, color: "#F59E0B" },
                            { name: "Grasas", value: monthlyStats.summary.total_fats, color: "#10B981" },
                          ]}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {[
                            { name: "Proteínas", value: monthlyStats.summary.total_protein, color: "#EF4444" },
                            { name: "Carbohidratos", value: monthlyStats.summary.total_carbs, color: "#F59E0B" },
                            { name: "Grasas", value: monthlyStats.summary.total_fats, color: "#10B981" },
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `${value}g`} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <div className="text-center">
                        <div className="w-4 h-4 bg-red-500 rounded-full mx-auto mb-1"></div>
                        <p className="text-xs text-gray-600">Proteínas</p>
                        <p className="text-sm font-bold">{monthlyStats.summary.total_protein}g</p>
                      </div>
                      <div className="text-center">
                        <div className="w-4 h-4 bg-yellow-500 rounded-full mx-auto mb-1"></div>
                        <p className="text-xs text-gray-600">Carbohidratos</p>
                        <p className="text-sm font-bold">{monthlyStats.summary.total_carbs}g</p>
                      </div>
                      <div className="text-center">
                        <div className="w-4 h-4 bg-green-500 rounded-full mx-auto mb-1"></div>
                        <p className="text-xs text-gray-600">Grasas</p>
                        <p className="text-sm font-bold">{monthlyStats.summary.total_fats}g</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Promedios y Totales */}
                {statsPeriod === "week" && weeklyStats && (
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Promedios Semanales</h2>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Calorías</span>
                        <span className="font-bold text-[#2284AB]">{Math.round(weeklyStats.averages.avg_calories)} kcal/día</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Proteínas</span>
                        <span className="font-bold text-red-600">{Math.round(weeklyStats.averages.avg_protein)} g/día</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Carbohidratos</span>
                        <span className="font-bold text-yellow-600">{Math.round(weeklyStats.averages.avg_carbs)} g/día</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Grasas</span>
                        <span className="font-bold text-green-600">{Math.round(weeklyStats.averages.avg_fats)} g/día</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Comidas</span>
                        <span className="font-bold text-purple-600">{weeklyStats.averages.avg_meals.toFixed(1)} comidas/día</span>
                      </div>
                    </div>
                  </div>
                )}

                {statsPeriod === "month" && monthlyStats && (
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Promedios Mensuales</h2>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Calorías</span>
                        <span className="font-bold text-[#2284AB]">{Math.round(monthlyStats.summary.avg_calories)} kcal/día</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Proteínas</span>
                        <span className="font-bold text-red-600">{Math.round(monthlyStats.summary.avg_protein)} g/día</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Carbohidratos</span>
                        <span className="font-bold text-yellow-600">{Math.round(monthlyStats.summary.avg_carbs)} g/día</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Grasas</span>
                        <span className="font-bold text-green-600">{Math.round(monthlyStats.summary.avg_fats)} g/día</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Total Comidas</span>
                        <span className="font-bold text-purple-600">{monthlyStats.summary.total_meals} comidas</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeNav === "foto" && (
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-2 text-gray-800">Agregar Comida</h2>
              <p className="text-gray-600 text-sm mb-6">
                Captura o selecciona una foto de tu comida y nuestra IA analizará automáticamente las calorías y nutrientes.
              </p>

              <div className="space-y-3">
                {/* Botón Cámara */}
                <button
                  onClick={() => setShowCamera(true)}
                  disabled={uploadingImage}
                  className="w-full bg-[#2284AB] text-white py-4 rounded-lg font-semibold hover:bg-[#1a6a8a] transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Tomar Foto</span>
                </button>

                {/* Botón Galería */}
                <label className={`w-full bg-gray-600 text-white py-4 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-colors ${
                  uploadingImage
                    ? 'opacity-50 cursor-not-allowed'
                    : 'cursor-pointer hover:bg-gray-700'
                }`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Seleccionar de Galería</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleGallerySelect}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Indicador de carga */}
              {uploadingImage && (
                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-center space-x-2 text-[#2284AB]">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="font-semibold">Analizando imagen...</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div className="bg-[#2284AB] h-2 rounded-full animate-pulse w-2/3"></div>
                  </div>
                  <p className="text-center text-sm text-gray-600">
                    Esto puede tomar unos segundos
                  </p>
                </div>
              )}
            </div>

            {/* Instrucciones adicionales */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <h3 className="font-semibold text-gray-800 mb-2 flex items-center space-x-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Consejos para mejores resultados:</span>
              </h3>
              <ul className="text-sm text-gray-700 space-y-1 ml-7">
                <li>• Toma la foto con buena iluminación</li>
                <li>• Asegúrate de que toda la comida sea visible</li>
                <li>• Evita sombras sobre el plato</li>
                <li>• Mantén la cámara paralela al plato</li>
              </ul>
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

      {/* Modal de Cámara */}
      {showCamera && (
        <CameraCapture
          onCapture={handleImageCapture}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
}
