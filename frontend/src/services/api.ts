import axios from 'axios';
import type {
    User, Food, Meal, FoodItem, DailyStats, WeeklyStats,
    MonthlyStats, TodayMeals, NutritionSummary, PaginatedResponse,
    LoginResponse, RegisterResponse
} from './index';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Token ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error.response?.data || error);
    }
);

//AUTH 

export const auth = {
    register: (userData: {
        username: string;
        email: string;
        password: string;
        password2: string;
        first_name?: string;
        last_name?: string;
        weight?: number | string;
        height?: number | string;
        age?: number | string;
        city?: string;
        gender?: string;
        goal_type?: string;
        target_calories?: number | string;
        target_protein?: number | string;
        target_carbs?: number | string;
        target_fats?: number | string;
    }) => api.post<RegisterResponse>('/auth/register/', userData),

    login: (credentials: { username: string; password: string }) =>
        api.post<LoginResponse>('/auth/login/', credentials),

    logout: () => api.post('/auth/logout/'),

    getProfile: () => api.get<User>('/auth/profile/'),

    updateProfile: (data: Partial<User>) => api.put<User>('/auth/profile/', data),

    changePassword: (data: {
        old_password: string;
        new_password: string;
        new_password2: string;
    }) => api.post('/auth/change-password/', data),

    forgotPassword: (email: string) =>
        api.post('/auth/forgot-password/', { email }),

    resetPassword: (data: {
        uid: string;
        token: string;
        new_password: string;
        new_password2: string;
    }) => api.post('/auth/reset-password/', data),
};

// NUTRITION 

export const nutrition = {
    getAll: (params?: { search?: string; category?: string; region?: string }) =>
        api.get<PaginatedResponse<Food>>('/nutrition/', { params }),

    getById: (id: number) => api.get<Food>(`/nutrition/${id}/`),

    create: (data: Partial<Food>) => api.post<Food>('/nutrition/', data),

    update: (id: number, data: Partial<Food>) => api.put<Food>(`/nutrition/${id}/`, data),

    delete: (id: number) => api.delete(`/nutrition/${id}/`),

    getEcuadorian: () => api.get<PaginatedResponse<Food>>('/nutrition/ecuadorian/'),

    getCategories: () => api.get<Record<string, string>>('/nutrition/categories/'),

    getRegions: () => api.get<Record<string, string>>('/nutrition/regions/'),
};

// MEALS

export const meals = {
    getAll: (params?: { meal_type?: string; analysis_status?: string }) =>
        api.get<PaginatedResponse<Meal>>('/meals/', { params }),

    getById: (id: number) => api.get<Meal>(`/meals/${id}/`),

    create: (data: FormData) => api.post<Meal>('/meals/', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),

    uploadImage: (formData: FormData) =>
        api.post<Meal>('/meals/detect_from_photo/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    update: (id: number, data: Partial<Meal>) => api.put<Meal>(`/meals/${id}/`, data),

    delete: (id: number) => api.delete(`/meals/${id}/`),

    getToday: () => api.get<TodayMeals>('/meals/today/'),

    getWeek: () => api.get<Meal[]>('/meals/week/'),

    getMealTypes: () => api.get<Record<string, string>>('/meals/meal_types/'),

    addFoodItem: (mealId: number, data: { food_id: number; quantity: number }) =>
        api.post<FoodItem>(`/meals/${mealId}/add_food_item/`, data),

    removeFoodItem: (mealId: number, itemId: number) =>
        api.delete(`/meals/${mealId}/remove_food_item/?item_id=${itemId}`),

    // Nuevos endpoints con GPT
    getDailyMealPlan: () => api.get('/meals/daily_meal_plan/'),

    getNutritionTips: () => api.get('/meals/nutrition_tips/'),

    getWeeklyReport: () => api.get('/meals/weekly_report/'),

    getDishRecommendations: (region?: string) =>
        api.get('/meals/dish_recommendations/', { params: { region } }),

    // Analizar foto SIN guardar (para verificación)
    analyzePhoto: (formData: FormData) =>
        api.post('/meals/analyze_photo/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    // Guardar comida después de verificación
    saveVerifiedMeal: (formData: FormData) =>
        api.post('/meals/save_verified_meal/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    // Actualizar nutrición de una comida (después de verificación manual)
    updateMealNutrition: (data: {
        description?: string;
        estimated_calories?: number;
        estimated_protein?: number;
        estimated_carbs?: number;
        estimated_fats?: number;
    }) => api.post('/meals/update_latest_nutrition/', data),
};

// ANALYTICS 

export const analytics = {
    getDaily: () => api.get<PaginatedResponse<DailyStats>>('/analytics/daily/'),

    getToday: () => api.get<DailyStats>('/analytics/daily/today/'),

    getWeek: () => api.get<WeeklyStats>('/analytics/daily/week/'),

    getMonth: () => api.get<MonthlyStats>('/analytics/daily/month/'),

    getSummary: () => api.get<NutritionSummary>('/analytics/summary/'),

    recalculate: (date?: string) => api.post('/analytics/daily/recalculate/', { date }),
};

export default api;
