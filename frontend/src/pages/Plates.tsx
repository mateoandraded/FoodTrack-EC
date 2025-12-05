import { useState, useEffect } from 'react';
import { Camera, Search, Sparkles } from 'lucide-react';
import CameraCapture from '../components/CameraCapture';
import DetectionResultModal from '../components/DetectionResultModal';
import { mealService } from '../services/mealService';
import { meals } from '../services/api';
import type { DetectionResult } from '../services/mealService';

const Plates = () => {
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [mealTypeForDetection, setMealTypeForDetection] = useState<string>('lunch');
  const [dishes, setDishes] = useState<any[]>([]);

  useEffect(() => {
    loadDishRecommendations();
  }, [activeFilter]);

  const loadDishRecommendations = async () => {
    setLoadingRecommendations(true);
    try {
      const region = activeFilter !== 'Todos' ? activeFilter : undefined;
      const response = await meals.getDishRecommendations(region);

      if (response.data?.recommendations && response.data.recommendations.length > 0) {
        // Agregar IDs y formatear datos de GPT
        const formattedDishes = response.data.recommendations.map((dish: any, index: number) => ({
          id: index + 1,
          name: dish.name,
          description: dish.description,
          region: dish.region,
          image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop',
          nutrition: {
            calories: dish.calories,
            protein: dish.protein,
            carbs: dish.carbs,
            fat: dish.fats || dish.fat,
          },
          servingSize: '1 porción',
          reason: dish.reason
        }));
        setDishes(formattedDishes);
      } else {
        setDishes([]);
      }
    } catch (error) {
      console.error('Error al cargar recomendaciones:', error);
      setDishes([]);
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const handleCapture = async (imageFile: File) => {
    setLoading(true);

    try {
      const result = await mealService.detectFromPhoto(
        imageFile,
        mealTypeForDetection,
        true
      );

      setDetectionResult(result);
      setShowCamera(false);
      loadDishRecommendations();
    } catch (error) {
      console.error('Error detectando plato:', error);
      alert('Error al procesar la imagen. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const filters = ['Todos', 'Costa', 'Sierra', 'Oriente'];

  const filteredDishes = dishes.filter(dish => {
    const matchesFilter = activeFilter === 'Todos' || dish.region === activeFilter || dish.region?.includes(activeFilter);
    const matchesSearch = dish.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-4 md:p-6 space-y-3 md:space-y-4 pb-20">
      <div className="fixed bottom-20 right-4 z-40">
        <button
          onClick={() => setShowCamera(true)}
          className="bg-[#2284AB] text-white p-4 rounded-full shadow-lg hover:bg-[#1a6a8a] transition-all animate-pulse"
        >
          <Camera size={24} />
        </button>
      </div>

      <div className="mb-2 md:mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800">Platos Recomendados</h2>
        <p className="text-xs md:text-sm text-gray-600">
          {loadingRecommendations ? 'Generando recomendaciones con IA...' : 'Personalizados para ti'}
        </p>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={20} />
          <h3 className="font-bold">Recomendaciones Inteligentes</h3>
        </div>
        <p className="text-sm">Estos platos son seleccionados específicamente para tus necesidades nutricionales</p>
      </div>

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

      <div className="flex gap-2 overflow-x-auto pb-2">
        {filters.map((filter) => (
          <button
            key={filter}
            className={`px-3 md:px-4 py-1 md:py-2 rounded-full font-semibold text-xs md:text-sm whitespace-nowrap transition-all ${
              activeFilter === filter
                ? 'bg-[#2284AB] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      {loadingRecommendations ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <svg className="animate-spin h-12 w-12 mx-auto text-[#2284AB]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="mt-4 text-gray-600">Generando recomendaciones personalizadas...</p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {filteredDishes.map((dish) => (
              <div key={dish.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden">
                <div className="relative w-full aspect-square overflow-hidden bg-gray-100">
                  <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
                  <span className="absolute top-1 right-1 bg-[#2284AB] text-white text-xs font-semibold px-1.5 py-0.5 rounded">
                    {dish.region}
                  </span>
                </div>
                <div className="p-2">
                  <h3 className="font-semibold text-gray-800 text-xs truncate">{dish.name}</h3>
                  <p className="text-xs text-gray-600 line-clamp-1 mb-2">{dish.description}</p>

                  {dish.reason && (
                    <div className="bg-indigo-50 rounded p-1.5 mb-2 border border-indigo-100">
                      <p className="text-xs text-indigo-700 line-clamp-2">{dish.reason}</p>
                    </div>
                  )}

                  <div className="bg-orange-50 rounded-lg p-2 mb-2 border border-orange-100">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <span className="text-lg">🔥</span>
                      <span className="font-bold text-orange-600 text-sm">{dish.nutrition.calories} kcal</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 mb-2">
                    <div className="text-center p-1.5 bg-blue-50 rounded border border-blue-100">
                      <p className="text-xs text-gray-600 font-semibold">Prot</p>
                      <p className="text-xs font-bold text-blue-600">{dish.nutrition.protein}g</p>
                    </div>
                    <div className="text-center p-1.5 bg-yellow-50 rounded border border-yellow-100">
                      <p className="text-xs text-gray-600 font-semibold">Carbs</p>
                      <p className="text-xs font-bold text-yellow-600">{dish.nutrition.carbs}g</p>
                    </div>
                    <div className="text-center p-1.5 bg-purple-50 rounded border border-purple-100">
                      <p className="text-xs text-gray-600 font-semibold">Grasas</p>
                      <p className="text-xs font-bold text-purple-600">{dish.nutrition.fat}g</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 text-center">{dish.servingSize}</p>
                </div>
              </div>
            ))}
          </div>

          {filteredDishes.length === 0 && !loadingRecommendations && (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <p className="text-gray-500 mb-4">No hay recomendaciones disponibles en este momento</p>
              <p className="text-sm text-gray-400">Registra más comidas para obtener recomendaciones personalizadas</p>
            </div>
          )}
        </>
      )}

      {showCamera && (
        <CameraCapture
          onCapture={handleCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      {detectionResult && (
        <DetectionResultModal
          result={detectionResult}
          onClose={() => setDetectionResult(null)}
        />
      )}

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2284AB] mx-auto"></div>
            <p className="mt-4 text-gray-700">Detectando plato...</p>
            <p className="text-sm text-gray-500 mt-2">Esto puede tomar unos segundos</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Plates;
