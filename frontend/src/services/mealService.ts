import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface DetectionResult {
  meal: {
    id: number;
    description: string;
    meal_type: string;
    estimated_calories: number;
    estimated_protein: number;
    estimated_carbs: number;
    estimated_fats: number;
    photo: string;
    eaten_at: string;
  };
  detection: {
    mode: string;
    yolo?: {
      labels: string[];
    };
    rag?: {
      name: string;
      macros: {
        calorias: number;
        proteina: number;
        carbohidratos: number;
        grasas: number;
        fibra: number;
      };
      analysis?: string;
    };
  };
}

export interface Recommendation {
  plato: string;
  motivo: string;
  macros: {
    calorias: number;
    proteina: number;
    carbohidratos: number;
    grasas: number;
    fibra: number;
  };
  score_relevancia: number;
}

export interface WeeklyAnalytics {
  daily_breakdown: Array<{
    day: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    fiber: number;
    type: number;
  }>;
  weekly_averages: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    fiber: number;
  };
  total_calories_week: number;
  patterns: Array<{
    type: string;
    date: string;
    message: string;
    severity: string;
  }>;
  recommendations: string[];
}

export const mealService = {
  /**
   * Detecta plato desde una foto
   */
  async detectFromPhoto(
    photo: File,
    mealType: string,
    withRag: boolean = true
  ): Promise<DetectionResult> {
    const formData = new FormData();
    formData.append('photo', photo);
    formData.append('meal_type', mealType);
    formData.append('with_rag', withRag.toString());

    const token = localStorage.getItem('access_token');

    const response = await axios.post(
      `${API_BASE}/api/meals/detect_from_photo/`,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );

    return response.data;
  },

  /**
   * Obtiene análisis semanal
   */
  async getWeeklyAnalytics(): Promise<WeeklyAnalytics> {
    const token = localStorage.getItem('access_token');

    const response = await axios.get(
      `${API_BASE}/api/meals/weekly_analytics/`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    return response.data;
  },

  /**
   * Obtiene recomendaciones inteligentes
   */
  async getSmartRecommendations(userGoals?: {
    goal_calories?: number;
    goal_protein?: number;
    goal_carbs?: number;
    goal_fats?: number;
    goal_fiber?: number;
  }): Promise<Recommendation[]> {
    const token = localStorage.getItem('access_token');

    const response = await axios.get(
      `${API_BASE}/api/meals/smart_recommendations/`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params: userGoals
      }
    );

    return response.data;
  },

  /**
   * Busca información nutricional
   */
  async searchNutrition(query: string, topK: number = 5) {
    const token = localStorage.getItem('access_token');

    const response = await axios.get(
      `${API_BASE}/api/meals/search_nutrition/`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params: {
          q: query,
          top_k: topK
        }
      }
    );

    return response.data;
  }
};
