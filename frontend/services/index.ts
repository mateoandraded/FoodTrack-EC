// En este archivo se crearán todas las interfaces usadas en el backend

//Usuario
export interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    weight: number | null;
    height: number | null;
    age: number | null;
    city: string;
    created_at: string;
    updated_at: string;
}

// Interfaz alimento
export interface Food{
    id: number;
    name: string;
    name_variation: string[];
    category: string;
    category_display: string;
    description: string;
    is_ecuadorian: boolean;
    region:string;
    region_display:string;
    calories:number;
    protein: number;
    carbs: number;
    fats: number;
    fiber: number | null;
    created_at: string;
}

export interface FoodItem{
    id:number;
    food: Food;
    quantity: number;
    calories:number;
    protein: number;
    carbs: number;
    fats:number;
}

export interface Meal{
    id:number;
    user:User;
    description: string;
    photo: string | null;
    meal_type: string;
    eaten_at: string;
    analysis_status: string;
    analysis_status_display: string;
    detected_foods: string[] | null;
    estimated_calories: number; 
    estimated_protein: number | null;
    estimated_carbs: number | null;
    estimated_fats: number | null;
    food_items: FoodItem[];
    created_at: string;
    updated_at: string;
}

export interface DailyStats{
    id?: number;
    date: string;
    total_meals: number;
    total_calories: number;
    total_protein: number;
    total_carbs: number;
    total_fats: number;
    meal_distribution: Record<string, number>;
}

export interface WeeklyStats {
    period: string;
    daily_stats: DailyStats[];
    averages: {
        avg_calories: number;
        avg_protein: number;
        avg_carbs: number;
        avg_fats: number;
        avg_meals: number;
    };
    totals: {
        total_calories: number;
        total_protein: number;
        total_carbs: number;
        total_fats: number;
        total_meals: number;
    };
}

// Estadísticas mensuales
export interface MonthlyStats {
    period: string;
    daily_stats: DailyStats[];
    summary: {
        total_calories: number;
        total_protein: number;
        total_carbs: number;
        total_fats: number;
        total_meals: number;
        avg_calories: number;
        avg_protein: number;
        avg_carbs: number;
        avg_fats: number;
    };
}

  // Comidas de hoy
export interface TodayMeals {
    date: string;
    meals: Meal[];
    totals: {
        total_meals: number;
        total_calories: number;
        total_protein: number;
        total_carbs: number;
        total_fats: number;
    };
}

  // Resumen nutricional
export interface NutritionSummary {
    today: {
        meals: number;
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
    };
    week: {
        meals: number;
        calories: number;
        avg_daily_calories: number;
    };
    total: {
        meals_recorded: number;
        days_tracked: number;
    };
}

  // Respuesta paginada del backend
export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

  // Auth responses
export interface LoginResponse {
    user: User;
    token: string;
    message: string;
}

export interface RegisterResponse {
    user: User;
    token: string;
    message: string;
}


