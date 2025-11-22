import axios from "axios";
import {
  User,
  Food,
  Meal,
  FoodItem,
  DailyStats,
  WeeklyStats,
  MonthlyStats,
  TodayMeals,
  NutritionSummary,
  PaginatedResponse,
  LoginResponse,
  RegisterResponse,
} from "./index";

//Variable para manejar el tema de las llamadas a la api
const api = axios.create({
  baseURL: "http://localhost:8000/api", //esta la voy a cambiar cuando se despliegue el servidor, por el momento para pruebas pongo la local
  headers: {
    "Content-Type": "application/json",
  },
});

//Interceptor del token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

//Interceptor para manejar errores
api.interceptors.request.use(
  (response) => response,
  (error) => {
    if ((error.response.status = 401)) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error.response.data || error);
  }
);

//Auth
export const auth = {
  register: (userData: {
    username: string;
    email: string;
    password: string;
    password2: string;
    first_name?: string;
    last_name?: string;
    weight?: number;
    height?: number;
    age?: number;
    city?: string;
  }) => api.post<RegisterResponse>("/auth/register/", userData),

  login: (credentials: { username: string; password: string }) =>
    api.post<LoginResponse>("/auth/login/", credentials),

  logout: () => api.post("/auth/logout/"),

  getProfile: () => api.get<User>("/auth/profile/"),

  updateProfile: (data: Partial<User>) => api.put<User>("/auth/profile/", data),

  changePassword: (data: {
    old_password: string;
    new_password: string;
    new_password2: string;
  }) => api.post("/auth/change-password/", data),
};

// NUTRITION 

export const nutrition = {
  getAll: (params?: { search?: string; category?: string; region?: string }) =>
    api.get<PaginatedResponse<Food>>("/nutrition/", { params }),

  getById: (id: number) => api.get<Food>(`/nutrition/${id}/`),

  create: (data: Partial<Food>) => api.post<Food>("/nutrition/", data),

  update: (id: number, data: Partial<Food>) =>
    api.put<Food>(`/nutrition/${id}/`, data),

  delete: (id: number) => api.delete(`/nutrition/${id}/`),

  getEcuadorian: () =>
    api.get<PaginatedResponse<Food>>("/nutrition/ecuadorian/"),

  getCategories: () =>
    api.get<Record<string, string>>("/nutrition/categories/"),

  getRegions: () => api.get<Record<string, string>>("/nutrition/regions/"),
};

// Meals

export const meals = {
  getAll: (params?: { meal_type?: string; analysis_status?: string }) =>
    api.get<PaginatedResponse<Meal>>("/meals/", { params }),

  getById: (id: number) => api.get<Meal>(`/meals/${id}/`),

  create: (data: FormData) =>
    api.post<Meal>("/meals/", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  update: (id: number, data: Partial<Meal>) =>
    api.put<Meal>(`/meals/${id}/`, data),

  delete: (id: number) => api.delete(`/meals/${id}/`),

  getToday: () => api.get<TodayMeals>("/meals/today/"),

  getWeek: () => api.get<Meal[]>("/meals/week/"),

  getMealTypes: () => api.get<Record<string, string>>("/meals/meal_types/"),

  addFoodItem: (mealId: number, data: { food_id: number; quantity: number }) =>
    api.post<FoodItem>(`/meals/${mealId}/add_food_item/`, data),

  removeFoodItem: (mealId: number, itemId: number) =>
    api.delete(`/meals/${mealId}/remove_food_item/?item_id=${itemId}`),
};

// ANALYTICS 

export const analytics = {
  getDaily: () => api.get<PaginatedResponse<DailyStats>>("/analytics/daily/"),

  getToday: () => api.get<DailyStats>("/analytics/daily/today/"),

  getWeek: () => api.get<WeeklyStats>("/analytics/daily/week/"),

  getMonth: () => api.get<MonthlyStats>("/analytics/daily/month/"),

  getSummary: () => api.get<NutritionSummary>("/analytics/summary/"),

  recalculate: (date?: string) =>
    api.post("/analytics/daily/recalculate/", { date }),
};
