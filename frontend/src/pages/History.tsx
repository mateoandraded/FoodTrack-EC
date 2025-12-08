import { useState, useEffect } from 'react';
import { Search, ChevronDown, ChevronUp, Flame, Beef, Wheat, Droplets } from 'lucide-react';

import { meals } from '../services/api';

interface HistoryItem {
  id: number;
  name: string;
  description: string;
  confidence: number;
  calories: number;
  time: string;
  date: Date;
  image: string;
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  ingredients: any[];
  servingSize: string;
  meal_type: string;
}

interface DaySummary {
  dateStr: string;
  dayName: string;
  formattedDate: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  mealsCount: number;
  meals: HistoryItem[];
}

const History = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const response = await meals.getAll();

      if (response.data?.results) {
        const formattedHistory = response.data.results.map((meal: any) => {
          const timeAgo = getTimeAgo(new Date(meal.eaten_at));

          return {
            id: meal.id,
            name: meal.description || 'Plato sin nombre',
            description: meal.description || '',
            confidence: 90,
            calories: meal.estimated_calories || 0,
            time: timeAgo,
            date: new Date(meal.eaten_at),
            image: meal.photo || 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=100&h=100&fit=crop',
            nutrition: {
              calories: meal.estimated_calories || 0,
              protein: meal.estimated_protein || 0,
              carbs: meal.estimated_carbs || 0,
              fat: meal.estimated_fats || 0,
              fiber: 0
            },
            ingredients: [],
            servingSize: '1 porción',
            meal_type: meal.meal_type
          };
        });

        setHistoryItems(formattedHistory);
      }
    } catch (error) {
      console.error('Error al cargar historial:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `Hace ${diffMins} min`;
    } else if (diffHours < 24) {
      return `Hace ${diffHours}h`;
    } else if (diffDays === 1) {
      return 'Ayer';
    } else if (diffDays < 7) {
      return `Hace ${diffDays} días`;
    } else {
      return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    }
  };

  const toggleDay = (dateStr: string) => {
    setExpandedDays(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dateStr)) {
        newSet.delete(dateStr);
      } else {
        newSet.add(dateStr);
      }
      return newSet;
    });
  };

  const sortedItems = [...historyItems].sort((a, b) => b.date.getTime() - a.date.getTime());

  const filteredHistory = sortedItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Agrupar por fecha y calcular totales
  const groupedHistory: DaySummary[] = Object.entries(
    filteredHistory.reduce((groups: Record<string, HistoryItem[]>, item: HistoryItem) => {
      const dateStr = item.date.toISOString().split('T')[0];
      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(item);
      return groups;
    }, {})
  ).map(([dateStr, items]) => {
    const date = new Date(dateStr);
    const localDate = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    
    return {
      dateStr,
      dayName: localDate.toLocaleDateString('es-ES', { weekday: 'long' }),
      formattedDate: localDate.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' }),
      totalCalories: Math.round(items.reduce((sum, i) => sum + i.nutrition.calories, 0)),
      totalProtein: Math.round(items.reduce((sum, i) => sum + i.nutrition.protein, 0)),
      totalCarbs: Math.round(items.reduce((sum, i) => sum + i.nutrition.carbs, 0)),
      totalFat: Math.round(items.reduce((sum, i) => sum + i.nutrition.fat, 0)),
      mealsCount: items.length,
      meals: items
    };
  }).sort((a, b) => new Date(b.dateStr).getTime() - new Date(a.dateStr).getTime());

  if (loading) {
    return (
      <div className="p-4 space-y-4 pb-20">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <svg className="animate-spin h-12 w-12 mx-auto text-[#0033A0]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="mt-4 text-gray-600">Cargando tu historial...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pb-20">
      {/* Header */}
      <div className="flex flex-col space-y-4">
        <h2 className="text-2xl font-bold text-gray-800">Historial</h2>
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar comidas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border-none ring-1 ring-gray-200 focus:ring-2 focus:ring-[#0033A0] bg-white shadow-sm transition-all"
          />
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
        </div>
      </div>

      {/* Days List */}
      <div className="space-y-3">
        {groupedHistory.map((day) => {
          const isExpanded = expandedDays.has(day.dateStr);
          
          return (
            <div key={day.dateStr} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
              {/* Day Header - Clickable */}
              <button
                onClick={() => toggleDay(day.dateStr)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1">
                  {/* Date Title */}
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-bold text-gray-800 capitalize">{day.dayName}</h3>
                    <span className="text-sm text-gray-500">{day.formattedDate}</span>
                    <span className="bg-[#0033A0] text-white text-xs px-2 py-0.5 rounded-full ml-auto mr-2">
                      {day.mealsCount} {day.mealsCount === 1 ? 'plato' : 'platos'}
                    </span>
                  </div>
                  
                  {/* Nutrition Summary */}
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Flame className="w-4 h-4 text-orange-500" />
                      <span className="font-semibold text-gray-700">{day.totalCalories}</span>
                      <span className="text-gray-400 text-xs">kcal</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Beef className="w-4 h-4 text-red-500" />
                      <span className="font-semibold text-gray-700">{day.totalProtein}</span>
                      <span className="text-gray-400 text-xs">g</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wheat className="w-4 h-4 text-amber-500" />
                      <span className="font-semibold text-gray-700">{day.totalCarbs}</span>
                      <span className="text-gray-400 text-xs">g</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets className="w-4 h-4 text-blue-500" />
                      <span className="font-semibold text-gray-700">{day.totalFat}</span>
                      <span className="text-gray-400 text-xs">g</span>
                    </div>
                  </div>
                </div>
                
                {/* Expand Icon */}
                <div className="ml-2">
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              {/* Expanded Content - Meals List */}
              {isExpanded && (
                <div className="border-t border-gray-100 bg-gray-50">
                  {day.meals.map((meal, index) => (
                    <div 
                      key={meal.id} 
                      className={`p-4 flex items-center gap-4 ${index !== day.meals.length - 1 ? 'border-b border-gray-100' : ''}`}
                    >
                      {/* Meal Image */}
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200">
                        <img 
                          src={meal.image} 
                          alt={meal.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=100&h=100&fit=crop';
                          }}
                        />
                      </div>
                      
                      {/* Meal Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-800 truncate">{meal.name}</h4>
                        <p className="text-xs text-gray-500 capitalize">{meal.meal_type || 'Comida'} • {meal.time}</p>
                        
                        {/* Mini Nutrition */}
                        <div className="flex items-center gap-3 mt-1 text-xs">
                          <span className="text-orange-600 font-medium">{Math.round(meal.nutrition.calories)} kcal</span>
                          <span className="text-red-500">P: {Math.round(meal.nutrition.protein)}g</span>
                          <span className="text-amber-600">C: {Math.round(meal.nutrition.carbs)}g</span>
                          <span className="text-blue-500">G: {Math.round(meal.nutrition.fat)}g</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredHistory.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">No se encontraron comidas.</p>
          <p className="text-gray-400 text-sm mt-1">Intenta con otro término de búsqueda</p>
        </div>
      )}
    </div>
  );
};

export default History;
