import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import DayDetailsModal from '../components/DayDetailsModal';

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

const History = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<{ date: string; meals: HistoryItem[] } | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const response = await meals.getAll();

      if (response.data?.results) {
        // Formatear datos del backend
        const formattedHistory = response.data.results.map((meal: any) => {
          const timeAgo = getTimeAgo(new Date(meal.eaten_at));

          return {
            id: meal.id,
            name: meal.description || 'Plato sin nombre',
            description: meal.description || '',
            confidence: 90, // Podríamos agregar esto al modelo si es necesario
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

  // Ordenar por fecha más reciente primero
  const sortedItems = [...historyItems].sort((a, b) => b.date.getTime() - a.date.getTime());

  const filteredHistory = sortedItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );



  if (loading) {
    return (
      <div className="p-4 space-y-4 pb-20">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <svg className="animate-spin h-12 w-12 mx-auto text-[#2284AB]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="mt-4 text-gray-600">Cargando tu historial...</p>
          </div>
        </div>
      </div>
    );
  }

  // Agrupar por fecha
  const groupedHistory = filteredHistory.reduce((groups: Record<string, HistoryItem[]>, item: HistoryItem) => {
    const dateStr = item.date.toISOString().split('T')[0];
    if (!groups[dateStr]) {
      groups[dateStr] = [];
    }
    groups[dateStr].push(item);
    return groups;
  }, {});

  return (
    <div className="p-4 space-y-6 pb-20">
      <div className="flex flex-col space-y-4">
        <h2 className="text-2xl font-bold text-gray-800">Historial</h2>
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar comidas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border-none ring-1 ring-gray-200 focus:ring-2 focus:ring-emerald-500 bg-white shadow-sm transition-all"
          />
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Object.entries(groupedHistory).map(([dateStr, items]: [string, any]) => {
          const date = new Date(dateStr);
          const localDate = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

          const dayName = localDate.toLocaleDateString('es-ES', { weekday: 'long' });
          const formattedDate = localDate.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });

          const dayCalories = items.reduce((sum: number, i: any) => sum + i.calories, 0);

          return (
            <div
              key={dateStr}
              onClick={() => {
                setSelectedDay({
                  date: `${dayName}, ${formattedDate}`,
                  meals: items
                });
              }}
              className="bg-gradient-to-br from-amber-500 to-emerald-600 rounded-2xl shadow-md p-4 aspect-square flex flex-col justify-between cursor-pointer hover:shadow-lg transition-all transform hover:-translate-y-1 text-white relative overflow-hidden"
            >
              <div className="relative z-10">
                <p className="text-2xl font-bold font-sans capitalize">{dayName}</p>
                <p className="text-sm font-medium opacity-90 mt-1">{formattedDate}</p>
              </div>

              <div className="relative z-10">
                <p className="text-xs font-medium bg-white/20 backdrop-blur-sm px-2 py-1 rounded inline-block">
                  {items.length} Comidas
                </p>
                <p className="text-lg font-bold mt-1">{Math.round(dayCalories)} <span className="text-xs font-normal">kcal</span></p>
              </div>

              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white opacity-20 rounded-full blur-xl"></div>
            </div>
          );
        })}
      </div>

      {filteredHistory.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No se encontraron comidas.</p>
        </div>
      )}

      {selectedDay && (
        <DayDetailsModal
          isOpen={!!selectedDay}
          onClose={() => setSelectedDay(null)}
          date={selectedDay.date}
          meals={selectedDay.meals}
        />
      )}
    </div>
  );
};

export default History;
