import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Beef, Wheat, Droplets } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { analytics, meals } from "../services/api";
import type { DailyStats, WeeklyStats, MonthlyStats, NutritionSummary } from "../services/index";
import CameraCapture from "../components/CameraCapture";
import GoalsModal from "../components/GoalsModal";
import ManualEntryModal from "../components/ManualEntryModal";
import MealVerificationModal from "../components/MealVerificationModal";
import History from "./History";
import Plates from "./Plates";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,

  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type NavOption = "home" | "estadisticas" | "foto" | "platos" | "historial";

// Tipo para el plato detectado
interface DetectedMeal {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState<NavOption>("home");
  const [todayStats, setTodayStats] = useState<DailyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [showGoalsModal, setShowGoalsModal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Estados para verificación de plato
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [detectedMeal, setDetectedMeal] = useState<DetectedMeal | null>(null);
  const [capturedImagePreview, setCapturedImagePreview] = useState<string | undefined>(undefined);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);

  // Estados para estadísticas
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats | null>(null);
  const [nutritionSummary, setNutritionSummary] = useState<NutritionSummary | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsPeriod, setStatsPeriod] = useState<"day" | "week" | "month">("day");
  const [usingMockData, setUsingMockData] = useState(false);

  // Estados para contenido dinámico con GPT
  const [suggestedMeals, setSuggestedMeals] = useState<any[]>([]);
  const [nutritionTips, setNutritionTips] = useState<string[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [weeklyReport, setWeeklyReport] = useState<any>(null);
  const [loadingReport, setLoadingReport] = useState(false);

  // Metas dinámicas del usuario (o defaults si no existen)
  const dailyGoals = {
    calories: user?.target_calories || 2000,
    protein: user?.target_protein || 150,
    carbs: user?.target_carbs || 250,
    fats: user?.target_fats || 65,
  };

  useEffect(() => {
    loadTodayStats();
    loadDynamicContent();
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

  const loadDynamicContent = async () => {
    setLoadingRecommendations(true);
    try {
      // Cargar plan de comidas y consejos dinámicos con GPT
      const [mealPlanRes, tipsRes] = await Promise.all([
        meals.getDailyMealPlan(),
        meals.getNutritionTips()
      ]);

      if (mealPlanRes.data?.plan) {
        setSuggestedMeals(mealPlanRes.data.plan);
      }

      if (tipsRes.data?.tips) {
        setNutritionTips(tipsRes.data.tips);
      }
    } catch (error) {
      console.error("Error al cargar contenido dinámico:", error);
      // Mantener valores vacíos en caso de error, se mostrarán fallbacks
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const generateWeeklyReport = async () => {
    setLoadingReport(true);
    setShowReportModal(true);
    try {
      const response = await meals.getWeeklyReport();

      if (response.data?.report) {
        setWeeklyReport(response.data);
      }
    } catch (error) {
      console.error("Error al generar reporte:", error);
      alert("Error al generar el reporte. Por favor intenta de nuevo.");
      setShowReportModal(false);
    } finally {
      setLoadingReport(false);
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
    setShowCamera(false);
    
    // Crear preview de la imagen
    const imagePreview = URL.createObjectURL(imageFile);
    setCapturedImagePreview(imagePreview);
    
    // Guardar el archivo para enviarlo después de la verificación
    setPendingImageFile(imageFile);
    
    try {
      const formData = new FormData();
      formData.append('photo', imageFile);
      formData.append('with_rag', 'true');

      // SOLO ANALIZAR - NO GUARDA EN LA BASE DE DATOS
      const response = await meals.analyzePhoto(formData);
      console.log('Análisis de imagen (sin guardar):', response.data);

      // Extraer datos de la respuesta del backend
      const data = response.data as any;

      // Crear objeto de plato detectado con valores del análisis
      const detected: DetectedMeal = {
        name: data.name || 'Plato detectado',
        calories: data.calories || 0,
        protein: data.protein || 0,
        carbs: data.carbs || 0,
        fats: data.fats || 0,
        fiber: data.fiber || 0,
      };

      console.log('Plato detectado:', detected);
      setDetectedMeal(detected);
      setShowVerificationModal(true);
      
    } catch (error) {
      console.error('Error al analizar imagen:', error);
      alert('Error al procesar la imagen. Por favor intenta de nuevo.');
      setCapturedImagePreview(undefined);
      setPendingImageFile(null);
    } finally {
      setUploadingImage(false);
    }
  };

  // Confirmar el plato (con posibles ediciones del usuario)
  const handleMealConfirm = async (confirmedMeal: DetectedMeal) => {
    try {
      if (!pendingImageFile) {
        throw new Error('No hay imagen pendiente para guardar');
      }

      // AHORA SÍ GUARDAR con los datos verificados/editados por el usuario
      const formData = new FormData();
      formData.append('photo', pendingImageFile);
      formData.append('name', confirmedMeal.name);
      formData.append('calories', confirmedMeal.calories.toString());
      formData.append('protein', confirmedMeal.protein.toString());
      formData.append('carbs', confirmedMeal.carbs.toString());
      formData.append('fats', confirmedMeal.fats.toString());
      formData.append('fiber', (confirmedMeal.fiber || 0).toString());
      formData.append('meal_type', 'other');

      console.log('Guardando comida verificada:', confirmedMeal);
      await meals.saveVerifiedMeal(formData);

      await loadTodayStats();
      alert(`¡${confirmedMeal.name} registrado exitosamente!`);
      
    } catch (error) {
      console.error('Error al guardar comida:', error);
      alert('Error al guardar la comida. Por favor intenta de nuevo.');
    } finally {
      setShowVerificationModal(false);
      setDetectedMeal(null);
      setCapturedImagePreview(undefined);
      setPendingImageFile(null);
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

  // Fallback para cuando no hay datos de GPT
  const defaultNutritionTips = [
    "Mantén una hidratación adecuada bebiendo al menos 8 vasos de agua al día",
    "Incluye proteínas en cada comida para mantener la saciedad y masa muscular",
    "Consume 5 porciones de frutas y verduras diarias para obtener vitaminas y fibra",
    "Prefiere alimentos naturales y evita los ultraprocesados",
    "Planifica tus comidas con anticipación para tomar mejores decisiones alimenticias",
  ];

  const defaultSuggestedMeals = [
    { time: "Desayuno (7:00 AM)", meal: "Avena con frutas y frutos secos", calories: 350, reason: "Comida balanceada para comenzar el día" },
    { time: "Media Mañana (10:00 AM)", meal: "Yogurt griego con miel", calories: 150, reason: "Snack ligero rico en proteína" },
    { time: "Almuerzo (1:00 PM)", meal: "Pollo a la plancha con ensalada y arroz integral", calories: 550, reason: "Comida principal balanceada" },
    { time: "Merienda (4:00 PM)", meal: "Frutas frescas y almendras", calories: 200, reason: "Snack saludable con grasas buenas" },
    { time: "Cena (7:00 PM)", meal: "Pescado al horno con vegetales", calories: 450, reason: "Cena ligera rica en omega-3" },
  ];

  // Usar datos dinámicos si están disponibles, sino usar fallback
  const displayedTips = nutritionTips.length > 0 ? nutritionTips : defaultNutritionTips;
  const displayedMeals = suggestedMeals.length > 0 ? suggestedMeals : defaultSuggestedMeals;

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <p className="text-xl text-gray-600">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-stone-50 flex flex-col">
      {/* Header */}
      <div className="bg-[#0033A0] text-white p-5 shadow flex items-start border-b-2 border-[#002080]">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-1">
            <div className="w-11 h-11 bg-[#002080] rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-semibold">Hola, {user?.first_name || user?.username}</h1>
              <p className="text-sm text-blue-100">Panel nutricional</p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowGoalsModal(true)}
            className="bg-[#002080] hover:bg-[#0033A0] px-3 py-2 rounded-md font-medium transition text-white text-sm"
            title="Editar metas"
          >
            Metas
          </button>
          <button
            onClick={generateWeeklyReport}
            className="nature-gradient hover:opacity-90 px-3 py-2 rounded-lg font-medium transition shadow-lg text-white flex items-center space-x-2 text-sm"
            title="Generar reporte semanal con IA"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="hidden md:inline">Reporte</span>
          </button>
          <button
            onClick={handleLogout}
            className="bg-[#002080] hover:bg-[#0033A0] px-3 py-2 rounded-md font-medium transition flex items-center space-x-2 text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden md:inline">Salir</span>
          </button>
        </div>
      </div>

      {/* Contenido Principal */}
      <div className="flex-1 overflow-y-auto pb-20">
        {activeNav === "home" && (
          <div className="p-4 space-y-5">
            {/* Meta Diaria */}
            <div className="bg-white rounded-lg shadow p-5 border border-gray-200">
              <div className="flex items-center space-x-2 mb-5">
                <div className="w-9 h-9 bg-slate-700 rounded-md flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">Tu día de hoy</h2>
                  <p className="text-xs text-gray-500">Progreso nutricional</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Calorías */}
                <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                  <div className="flex justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-xl">🔥</span>
                      <span className="font-medium text-gray-700">Calorías</span>
                    </div>
                    <span className="text-sm font-semibold text-amber-700">
                      {Math.round(todayStats?.total_calories || 0)} / {Math.round(dailyGoals.calories)} kcal
                    </span>
                  </div>
                  <div className="w-full bg-amber-100 rounded-full h-2.5">
                    <div
                      className="bg-amber-600 h-2.5 rounded-full transition-all duration-300"
                      style={{
                        width: `${calculatePercentage(
                          todayStats?.total_calories || 0,
                          dailyGoals.calories
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Gráfico Radial de Macros */}
                <div className="h-64 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                      cx="50%"
                      cy="50%"
                      innerRadius="30%"
                      outerRadius="100%"
                      barSize={10}
                      data={[
                        {
                          name: "Grasas",
                          value: calculatePercentage(todayStats?.total_fats || 0, dailyGoals.fats),
                          fullValue: todayStats?.total_fats || 0,
                          max: Math.max(dailyGoals.fats, 1),
                          fill: "#0033A0"
                        },
                        {
                          name: "Proteínas",
                          value: calculatePercentage(todayStats?.total_protein || 0, dailyGoals.protein),
                          fullValue: todayStats?.total_protein || 0,
                          max: Math.max(dailyGoals.protein, 1),
                          fill: "#EF4444"
                        },
                        {
                          name: "Carbohidratos",
                          value: calculatePercentage(todayStats?.total_carbs || 0, dailyGoals.carbs),
                          fullValue: todayStats?.total_carbs || 0,
                          max: Math.max(dailyGoals.carbs, 1),
                          fill: "#F59E0B"
                        },
                      ]}
                    >
                      <PolarAngleAxis
                        type="number"
                        domain={[0, 100]}
                        angleAxisId={0}
                        tick={false}
                      />
                      <RadialBar
                        background
                        cornerRadius={10}
                        dataKey="value"
                      />
                      <Tooltip
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        formatter={(value: number, name: string, props: any) => [
                          `${props.payload.fullValue} / ${props.payload.max}g`,
                          name
                        ]}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                      />
                    </RadialBarChart>
                  </ResponsiveContainer>

                  {/* Centro del gráfico (Calorías) */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-[#0033A0]">{Math.round((todayStats?.total_calories || 0) / dailyGoals.calories * 100)}%</p>
                    </div>
                  </div>
                </div>

                {/* Leyenda Detallada */}
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div className="bg-yellow-50 p-2 rounded-lg text-center border border-yellow-100">
                    <p className="text-xs text-yellow-600 font-semibold">Carbs</p>
                    <p className="text-sm font-bold text-gray-800">{Math.round(todayStats?.total_carbs || 0)} / {Math.round(dailyGoals.carbs)}g</p>
                  </div>
                  <div className="bg-red-50 p-2 rounded-lg text-center border border-red-100">
                    <p className="text-xs text-red-600 font-semibold">Proteínas</p>
                    <p className="text-sm font-bold text-gray-800">{Math.round(todayStats?.total_protein || 0)} / {Math.round(dailyGoals.protein)}g</p>
                  </div>
                  <div className="bg-blue-50 p-2 rounded-lg text-center border border-blue-200">
                    <p className="text-xs text-[#0033A0] font-semibold">Grasas</p>
                    <p className="text-sm font-bold text-gray-800">{Math.round(todayStats?.total_fats || 0)} / {Math.round(dailyGoals.fats)}g</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Plan Sugerido */}
            <div className="bg-white rounded-lg shadow p-5 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-9 h-9 bg-[#0033A0] rounded-md flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">Plan del día</h2>
                    <p className="text-xs text-gray-500">
                      {loadingRecommendations ? 'Generando con IA...' : 'Recomendaciones personalizadas'}
                    </p>
                  </div>
                </div>
                {loadingRecommendations && (
                  <svg className="animate-spin h-5 w-5 text-[#0033A0]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
              </div>
              <div className="space-y-2">
                {displayedMeals.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition border border-gray-200"
                  >
                    <div className="flex items-center space-x-2 flex-1 min-w-0">
                      <div className="w-9 h-9 bg-white rounded flex items-center justify-center border border-gray-200 shrink-0">
                        <span className="text-lg">{['🌅', '☕', '🍽️', '🍎', '🌙'][index]}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-800 text-sm">{item.time}</p>
                        <p className="text-xs text-gray-600 truncate">{item.meal}</p>
                        {item.reason && (
                          <p className="text-xs text-[#0033A0] mt-0.5 truncate">{item.reason}</p>
                        )}
                      </div>
                    </div>
                    <div className="bg-white px-2 py-1 rounded border border-gray-200 shrink-0 ml-2">
                      <span className="text-xs font-semibold text-gray-700">{item.calories} kcal</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Consejos de Nutrición */}
            <div className="bg-white rounded-lg shadow p-5 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-9 h-9 bg-[#0033A0] rounded-md flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">Consejos</h2>
                    <p className="text-xs text-gray-500">
                      {loadingRecommendations ? 'Generando con IA...' : 'Personalizados para ti'}
                    </p>
                  </div>
                </div>
                {loadingRecommendations && (
                  <svg className="animate-spin h-5 w-5 text-[#0033A0]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
              </div>
              <div className="space-y-2">
                {displayedTips.map((tip, index) => (
                  <div key={index} className="flex items-start space-x-2 p-3 bg-blue-50 rounded-md border border-blue-200">
                    <div className="shrink-0 w-7 h-7 bg-[#0033A0] rounded flex items-center justify-center text-white text-xs font-semibold">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed pt-0.5">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeNav === "estadisticas" && (
          <div className="p-4 space-y-4">
            {/* Toggle de Período */}
            <div className="bg-white rounded-xl shadow-md p-2">
              <div className="flex space-x-2">
                <button
                  onClick={() => setStatsPeriod("day")}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${statsPeriod === "day"
                    ? "nature-gradient text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                >
                  Hoy
                </button>
                <button
                  onClick={() => setStatsPeriod("week")}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${statsPeriod === "week"
                    ? "nature-gradient text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                >
                  Semana
                </button>
                <button
                  onClick={() => setStatsPeriod("month")}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${statsPeriod === "month"
                    ? "nature-gradient text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                >
                  Mes
                </button>
              </div>

              {/* Botón para cargar datos de ejemplo */}
              {(!weeklyStats || !monthlyStats || !nutritionSummary) && (
                <button
                  onClick={loadMockStatistics}
                  className="w-full py-2 px-4 bg-blue-100 text-[#0033A0] rounded-lg font-medium hover:bg-purple-200 transition-colors text-sm flex items-center justify-center space-x-2"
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
                  <svg className="animate-spin h-8 w-8 mx-auto text-[#0033A0]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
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
                    className="inline-flex items-center space-x-2 px-6 py-3 bg-[#0033A0] text-white rounded-lg font-semibold hover:bg-[#002080] transition-colors"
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
                    <span className="text-purple-600 mt-0.5">ℹ️</span>
                    <div>
                      <p className="text-sm font-semibold text-purple-800">Visualizando Datos de Ejemplo</p>
                      <p className="text-xs text-[#0033A0] mt-1">
                        Registra tus comidas para ver tus estadísticas reales.
                      </p>
                    </div>
                  </div>
                )}

                {/* Calorías Totales - Widget Principal */}
                <div className="bg-gradient-to-r from-[#0033A0] to-[#0055D4] rounded-xl shadow-lg p-5 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm opacity-80">Calorías {statsPeriod === 'day' ? 'Hoy' : statsPeriod === 'week' ? 'Semana' : 'Mes'}</p>
                        <p className="text-3xl font-bold">
                          {statsPeriod === 'day' ? Math.round(todayStats?.total_calories || 0) :
                            statsPeriod === 'week' ? Math.round(weeklyStats?.totals.total_calories || 0) :
                              Math.round(monthlyStats?.summary.total_calories || 0)}
                          <span className="text-lg font-normal ml-1">kcal</span>
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-4xl font-bold">
                        {(() => {
                          const current = statsPeriod === 'day' ? (todayStats?.total_calories || 0) :
                            statsPeriod === 'week' ? (weeklyStats?.totals.total_calories || 0) :
                              (monthlyStats?.summary.total_calories || 0);
                          const goal = statsPeriod === 'day' ? dailyGoals.calories :
                            statsPeriod === 'week' ? dailyGoals.calories * 7 :
                              dailyGoals.calories * 30;
                          return Math.min(Math.round((current / goal) * 100), 999);
                        })()}%
                      </p>
                      <p className="text-xs opacity-70">de tu meta</p>
                    </div>
                  </div>
                </div>

                {/* Macros - Grid de 3 columnas */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Proteínas */}
                  <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mb-2">
                        <Beef className="w-5 h-5 text-red-500" />
                      </div>
                      <p className="text-xs text-gray-500 mb-1">Proteínas</p>
                      <p className="text-xl font-bold text-gray-800">
                        {statsPeriod === 'day' ? Math.round(todayStats?.total_protein || 0) :
                          statsPeriod === 'week' ? Math.round(weeklyStats?.totals.total_protein || 0) :
                            Math.round(monthlyStats?.summary.total_protein || 0)}
                        <span className="text-sm font-normal text-gray-500">g</span>
                      </p>
                    </div>
                  </div>

                  {/* Carbohidratos */}
                  <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mb-2">
                        <Wheat className="w-5 h-5 text-amber-500" />
                      </div>
                      <p className="text-xs text-gray-500 mb-1">Carbohidratos</p>
                      <p className="text-xl font-bold text-gray-800">
                        {statsPeriod === 'day' ? Math.round(todayStats?.total_carbs || 0) :
                          statsPeriod === 'week' ? Math.round(weeklyStats?.totals.total_carbs || 0) :
                            Math.round(monthlyStats?.summary.total_carbs || 0)}
                        <span className="text-sm font-normal text-gray-500">g</span>
                      </p>
                    </div>
                  </div>

                  {/* Grasas */}
                  <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                        <Droplets className="w-5 h-5 text-blue-500" />
                      </div>
                      <p className="text-xs text-gray-500 mb-1">Grasas</p>
                      <p className="text-xl font-bold text-gray-800">
                        {statsPeriod === 'day' ? Math.round(todayStats?.total_fats || 0) :
                          statsPeriod === 'week' ? Math.round(weeklyStats?.totals.total_fats || 0) :
                            Math.round(monthlyStats?.summary.total_fats || 0)}
                        <span className="text-sm font-normal text-gray-500">g</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Modern Charts Section */}
                {((statsPeriod === "day" && todayStats) || ((statsPeriod === "week" || statsPeriod === "month") && (weeklyStats || monthlyStats))) && (
                  <div className="space-y-6">
                    {/* Gráficos Diarios */}
                    {statsPeriod === "day" && todayStats && (
                      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                        <h2 className="text-lg font-bold mb-6 text-gray-800 flex items-center">
                          <span className="w-1 h-6 bg-purple-500 rounded mr-2"></span>
                          Distribución Diaria (Macros)
                        </h2>
                        <div className="h-[250px] w-full flex items-center justify-center">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={[
                                  { name: 'Proteínas', value: Math.round(todayStats.total_protein || 0), color: '#EF4444' },
                                  { name: 'Carbs', value: Math.round(todayStats.total_carbs || 0), color: '#F59E0B' },
                                  { name: 'Grasas', value: Math.round(todayStats.total_fats || 0), color: '#0033A0' },
                                ]}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                {
                                  [
                                    { name: 'Proteínas', value: Math.round(todayStats.total_protein || 0), color: '#EF4444' },
                                    { name: 'Carbs', value: Math.round(todayStats.total_carbs || 0), color: '#F59E0B' },
                                    { name: 'Grasas', value: Math.round(todayStats.total_fats || 0), color: '#0033A0' },
                                  ].map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))
                                }
                              </Pie>
                              <Tooltip />
                              <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}
                    {/* Tendencia Calórica - Area Chart (Week/Month only) */}
                    {(statsPeriod === 'week' || statsPeriod === 'month') && (
                      <>
                        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                          <h2 className="text-lg font-bold mb-6 text-gray-800 flex items-center">
                            <span className="w-1 h-6 bg-[#0033A0] rounded mr-2"></span>
                            Tendencia de Calorías ({statsPeriod === 'month' ? 'Mes' : 'Semana'})
                          </h2>
                          <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart
                                data={statsPeriod === 'week' ? weeklyStats?.daily_stats : monthlyStats?.daily_stats}
                                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                              >
                                <defs>
                                  <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#0033A0" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#0033A0" stopOpacity={0} />
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis
                                  dataKey="date"
                                  tickFormatter={(date) => {
                                    const d = new Date(date);
                                    return statsPeriod === 'week'
                                      ? d.toLocaleDateString('es-ES', { weekday: 'short' })
                                      : d.getDate().toString();
                                  }}
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                                  dy={10}
                                />
                                <YAxis
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                                />
                                <Tooltip
                                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                  cursor={{ stroke: '#0033A0', strokeWidth: 1, strokeDasharray: '4 4' }}
                                />
                                <Area
                                  type="monotone"
                                  dataKey="total_calories"
                                  stroke="#0033A0"
                                  strokeWidth={3}
                                  fillOpacity={1}
                                  fill="url(#colorCalories)"
                                />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </div>

                        {/* Stacked Bar Chart for Macros (Month/Week) */}
                        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                          <h2 className="text-lg font-bold mb-6 text-gray-800 flex items-center">
                            <span className="w-1 h-6 bg-[#0033A0] rounded mr-2"></span>
                            Distribución de Macros ({statsPeriod === 'month' ? 'Mes' : 'Semana'})
                          </h2>
                          <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={statsPeriod === 'week' ? weeklyStats?.daily_stats : monthlyStats?.daily_stats}
                                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis
                                  dataKey="date"
                                  tickFormatter={(date) => {
                                    const d = new Date(date);
                                    return statsPeriod === 'week'
                                      ? d.toLocaleDateString('es-ES', { weekday: 'short' })
                                      : d.getDate().toString();
                                  }}
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fill: '#6B7280', fontSize: 12 }}
                                />
                                <YAxis
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fill: '#6B7280', fontSize: 12 }}
                                />
                                <Tooltip
                                  cursor={{ fill: '#F3F4F6' }}
                                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Legend />
                                <Bar dataKey="total_protein" name="Proteínas" stackId="a" fill="#EF4444" radius={[0, 0, 4, 4]} />
                                <Bar dataKey="total_carbs" name="Carbohidratos" stackId="a" fill="#F59E0B" />
                                <Bar dataKey="total_fats" name="Grasas" stackId="a" fill="#0033A0" radius={[4, 4, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </>
                    )}


                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeNav === "foto" && (
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-lg shadow p-5 border border-gray-200">
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-10 h-10 bg-blue-600 rounded-md flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">Agregar comida</h2>
                  <p className="text-xs text-gray-500">Análisis con IA</p>
                </div>
              </div>
              <p className="text-gray-600 text-sm mb-5 bg-blue-50 border border-blue-200 rounded-md p-3">
                📸 Toma una foto de tu comida y la IA calculará las calorías y nutrientes.
              </p>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  {/* Botón Cámara */}
                  <button
                    onClick={() => setShowCamera(true)}
                    disabled={uploadingImage}
                    className="nature-gradient text-white py-4 rounded-xl font-medium hover:opacity-90 transition flex flex-col items-center justify-center space-y-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                  >
                    <div className="bg-white/20 p-3 rounded-full">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <span>Cámara</span>
                  </button>

                  {/* Botón Manual */}
                  <button
                    onClick={() => setShowManualEntry(true)}
                    disabled={uploadingImage}
                    className="bg-white border-2 border-dashed border-[#0033A0] text-[#0033A0] py-4 rounded-xl font-medium hover:bg-[#0033A0]/5 transition flex flex-col items-center justify-center space-y-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="bg-[#0033A0]/10 p-3 rounded-full">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </div>
                    <span>Manual</span>
                  </button>
                </div>

                {/* Botón Galería */}
                <label className={`w-full bg-[#0033A0] text-white py-3 rounded-md font-medium flex items-center justify-center space-x-2 transition shadow-sm ${uploadingImage
                  ? 'opacity-50 cursor-not-allowed'
                  : 'cursor-pointer hover:bg-[#002080]'
                  }`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Desde galería</span>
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
                <div className="mt-5 space-y-2 bg-blue-50 rounded-md p-4 border border-blue-200">
                  <div className="flex items-center justify-center space-x-2 text-blue-700">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="font-medium">Analizando imagen...</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full animate-pulse w-2/3"></div>
                  </div>
                  <p className="text-center text-xs text-blue-700">
                    Esto puede tomar unos segundos
                  </p>
                </div>
              )}
            </div>

            {/* Instrucciones adicionales */}
            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
              <h3 className="font-semibold text-gray-800 mb-2 flex items-center space-x-2">
                <div className="w-7 h-7 bg-amber-600 rounded flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm">Consejos para mejores resultados</span>
              </h3>
              <ul className="text-xs text-gray-700 space-y-1.5">
                {['💡 Toma la foto con buena iluminación', '👁️ Asegúrate de que toda la comida sea visible', '🚫 Evita sombras sobre el plato', '📐 Mantén la cámara paralela al plato'].map((tip, idx) => (
                  <li key={idx} className="flex items-center space-x-2 bg-white rounded p-2 border border-amber-100">
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeNav === "platos" && <Plates />}

        {activeNav === "historial" && <History />}
      </div>


      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-300 shadow">
        <div className="flex justify-around items-center h-16">
          {/* Home */}
          <button
            onClick={() => setActiveNav("home")}
            className={`flex flex-col items-center justify-center flex-1 h-full transition ${activeNav === "home" ? "text-[#0033A0]" : "text-gray-400"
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
            <span className="text-xs mt-0.5 font-medium">Inicio</span>
          </button>

          {/* Estadísticas */}
          <button
            onClick={() => setActiveNav("estadisticas")}
            className={`flex flex-col items-center justify-center flex-1 h-full transition ${activeNav === "estadisticas" ? "text-[#0033A0]" : "text-gray-400"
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
            <span className="text-xs mt-0.5 font-medium">Estadísticas</span>
          </button>

          {/* Tomar Foto / Agregar - Botón Central */}
          <button
            onClick={() => setActiveNav("foto")}
            className="flex flex-col items-center justify-center -mt-6"
          >
            <div className="nature-gradient rounded-full p-4 shadow-lg border-4 border-white transform active:scale-95 transition-transform">
              <svg
                className="w-7 h-7 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
          </button>

          {/* Platos */}
          <button
            onClick={() => setActiveNav("platos")}
            className={`flex flex-col items-center justify-center flex-1 h-full transition ${activeNav === "platos" ? "text-[#0033A0]" : "text-gray-400"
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
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
            <span className="text-xs mt-0.5 font-medium">Sugerencias</span>
          </button>

          {/* Historial */}
          <button
            onClick={() => setActiveNav("historial")}
            className={`flex flex-col items-center justify-center flex-1 h-full transition ${activeNav === "historial" ? "text-[#0033A0]" : "text-gray-400"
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
            <span className="text-xs mt-0.5 font-medium">Historial</span>
          </button>
        </div>
      </div>

      {
        showCamera && (
          <CameraCapture
            onCapture={handleImageCapture}
            onClose={() => setShowCamera(false)}
          />
        )
      }

      <GoalsModal
        isOpen={showGoalsModal}
        onClose={() => setShowGoalsModal(false)}
        currentUser={user}
        onUpdate={() => {
          window.location.reload();
        }}
      />

      <ManualEntryModal
        isOpen={showManualEntry}
        onClose={() => setShowManualEntry(false)}
        onSuccess={() => {
          loadTodayStats();
          setActiveNav("home");
        }}
      />

      {/* Modal de Verificación de Plato */}
      <MealVerificationModal
        isOpen={showVerificationModal}
        onClose={() => {
          setShowVerificationModal(false);
          setDetectedMeal(null);
          setCapturedImagePreview(undefined);
        }}
        detectedMeal={detectedMeal}
        onConfirm={handleMealConfirm}
        imagePreview={capturedImagePreview}
      />

      {/* Modal de Reporte Semanal */}
      {
        showReportModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div>
                      <h2 className="text-2xl font-bold">Reporte Semanal</h2>
                      <p className="text-sm text-indigo-100">Análisis generado con IA</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowReportModal(false)}
                    className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="p-6">
                {loadingReport ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <svg className="animate-spin h-12 w-12 text-[#0033A0] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-gray-600 text-lg font-semibold">Generando tu reporte personalizado...</p>
                    <p className="text-gray-500 text-sm mt-2">Analizando tus datos con IA</p>
                  </div>
                ) : weeklyReport ? (
                  <div className="space-y-6">
                    {/* Resumen General */}
                    <div className="bg-blue-50 rounded-lg p-5 border border-blue-200">
                      <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Resumen
                      </h3>
                      <p className="text-gray-700 leading-relaxed">{weeklyReport.report.summary}</p>
                    </div>

                    {/* Datos Semanales */}
                    <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                      <h3 className="text-lg font-bold text-gray-800 mb-3">Estadísticas de la Semana</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white p-3 rounded border">
                          <p className="text-sm text-gray-600">Calorías Totales</p>
                          <p className="text-xl font-bold text-[#0033A0]">{weeklyReport.weekly_data.total_calories.toLocaleString()}</p>
                        </div>
                        <div className="bg-white p-3 rounded border">
                          <p className="text-sm text-gray-600">Promedio Diario</p>
                          <p className="text-xl font-bold text-[#0033A0]">{Math.round(weeklyReport.weekly_data.avg_daily_calories)}</p>
                        </div>
                        <div className="bg-white p-3 rounded border">
                          <p className="text-sm text-gray-600">Comidas Registradas</p>
                          <p className="text-xl font-bold text-[#0033A0]">{weeklyReport.weekly_data.meals_count}</p>
                        </div>
                        <div className="bg-white p-3 rounded border">
                          <p className="text-sm text-gray-600">Proteína Total</p>
                          <p className="text-xl font-bold text-[#0033A0]">{Math.round(weeklyReport.weekly_data.total_protein)}g</p>
                        </div>
                      </div>
                    </div>

                    {/* Logros */}
                    {weeklyReport.report.achievements && weeklyReport.report.achievements.length > 0 && (
                      <div className="bg-green-50 rounded-lg p-5 border border-green-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                          <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Logros de la Semana
                        </h3>
                        <ul className="space-y-2">
                          {weeklyReport.report.achievements.map((achievement: string, index: number) => (
                            <li key={index} className="flex items-start space-x-2">
                              <span className="text-green-600 mt-1">✓</span>
                              <span className="text-gray-700">{achievement}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Áreas de Mejora */}
                    {weeklyReport.report.areas_to_improve && weeklyReport.report.areas_to_improve.length > 0 && (
                      <div className="bg-yellow-50 rounded-lg p-5 border border-yellow-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                          <svg className="w-5 h-5 mr-2 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          Áreas de Mejora
                        </h3>
                        <ul className="space-y-2">
                          {weeklyReport.report.areas_to_improve.map((area: string, index: number) => (
                            <li key={index} className="flex items-start space-x-2">
                              <span className="text-yellow-600 mt-1">⚠</span>
                              <span className="text-gray-700">{area}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Recomendaciones */}
                    {weeklyReport.report.recommendations && weeklyReport.report.recommendations.length > 0 && (
                      <div className="bg-purple-50 rounded-lg p-5 border border-purple-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                          <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                          Recomendaciones
                        </h3>
                        <ul className="space-y-2">
                          {weeklyReport.report.recommendations.map((rec: string, index: number) => (
                            <li key={index} className="flex items-start space-x-2">
                              <span className="text-purple-600 mt-1">💡</span>
                              <span className="text-gray-700">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Objetivos para la Próxima Semana */}
                    {weeklyReport.report.next_week_goals && weeklyReport.report.next_week_goals.length > 0 && (
                      <div className="bg-indigo-50 rounded-lg p-5 border border-indigo-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                          <svg className="w-5 h-5 mr-2 text-[#0033A0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                          </svg>
                          Objetivos para la Próxima Semana
                        </h3>
                        <ul className="space-y-2">
                          {weeklyReport.report.next_week_goals.map((goal: string, index: number) => (
                            <li key={index} className="flex items-start space-x-2">
                              <span className="text-[#0033A0] mt-1">🎯</span>
                              <span className="text-gray-700">{goal}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No se pudo generar el reporte</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}
