import { useState, useEffect } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import DishDetailModal from '../components/DishDetailModal';
import { meals } from '../services/api';

const History = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDish, setSelectedDish] = useState<any>(null);
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  const totalCalories = filteredHistory.reduce((sum, item) => sum + item.calories, 0);
  const totalPlates = filteredHistory.length;
  const avgConfidence = Math.round(filteredHistory.reduce((sum, item) => sum + item.confidence, 0) / filteredHistory.length);

  const getConfidenceBadgeColor = (confidence: number) => {
    if (confidence >= 90) return 'bg-green-100 text-green-700';
    if (confidence >= 80) return 'bg-yellow-100 text-yellow-700';
    return 'bg-orange-100 text-orange-700';
  };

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

  return (
    <div className="p-4 space-y-4 pb-20">
      {/* Total Summary Card - Moved to Top */}
      {filteredHistory.length > 0 && (
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-lg p-4 space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-blue-900 font-bold text-sm">Total Registrado</h3>
              <p className="text-xs text-blue-700 mt-1">
                {totalPlates} {totalPlates === 1 ? 'plato analizado' : 'platos analizados'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-900">{totalCalories}</p>
              <p className="text-xs text-blue-700">kcal totales</p>
            </div>
          </div>
          <div className="pt-2 border-t border-blue-200">
            <p className="text-xs text-blue-700">Confianza promedio: <span className="font-bold">{avgConfidence}%</span></p>
          </div>
        </div>
      )}

      {/* Section Title */}
      <div className="mb-2">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800">Historial de Análisis</h2>
        <p className="text-xs md:text-sm text-gray-600">Tus platos registrados ordenados por fecha</p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Buscar plato..."
          className="w-full pl-10 pr-4 py-2 md:py-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* History List */}
      <div className="space-y-3">
        {filteredHistory.map((item) => (
          <div 
            key={item.id} 
            onClick={() => setSelectedDish(item)}
            className="bg-white rounded-lg shadow-sm p-3 flex items-center gap-3 hover:shadow-md transition-all cursor-pointer border border-transparent hover:border-blue-200 hover:bg-blue-50"
          >
            <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
              <img 
                src={item.image} 
                alt={item.name} 
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-gray-800 truncate">{item.name}</h3>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${getConfidenceBadgeColor(item.confidence)}`}>
                  {item.confidence}%
                </span>
              </div>
              
              <div className="flex items-center gap-3 text-xs text-gray-600 mb-1">
                <span>🔥 {item.calories} kcal</span>
                <span>📅 {item.time}</span>
              </div>
            </div>
            
            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
          </div>
        ))}
      </div>

      {filteredHistory.length === 0 && historyItems.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-gray-500 mb-2">No hay comidas registradas aún</p>
          <p className="text-sm text-gray-400">Comienza a registrar tus comidas para ver tu historial</p>
        </div>
      )}

      {filteredHistory.length === 0 && historyItems.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <p className="text-gray-500">No hay platos que coincidan con tu búsqueda</p>
        </div>
      )}

      {/* Modal de Detalles del Plato */}
      {selectedDish && <DishDetailModal dish={selectedDish} onClose={() => setSelectedDish(null)} />}
    </div>
  );
};

export default History;
