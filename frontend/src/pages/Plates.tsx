import { useState } from 'react';
import { Camera, Search, Sparkles } from 'lucide-react';
import CameraCapture from '../components/CameraCapture';
import DetectionResultModal from '../components/DetectionResultModal';
import { mealService } from '../services/mealService';
import type { DetectionResult } from '../services/mealService';

const Plates = () => {
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [mealTypeForDetection, setMealTypeForDetection] = useState<string>('lunch');

  const handleCapture = async (imageFile: File) => {
    setLoading(true);

    try {
      const result = await mealService.detectFromPhoto(
        imageFile,
        mealTypeForDetection,
        true // with_rag=true
      );

      setDetectionResult(result);
      setShowCamera(false);
    } catch (error) {
      console.error('Error detectando plato:', error);
      alert('Error al procesar la imagen. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const dishes = [
    {
      id: 1,
      name: 'Encebollado',
      description: 'Sopa de pescado albacora con yuca, tomate y cebolla encurtida.',
      region: 'Costa',
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop',
      nutrition: {
        calories: 380,
        protein: 28,
        carbs: 35,
        fat: 12
      },
      servingSize: '1 plato (350g)'
    },
    {
      id: 2,
      name: 'Arroz con Menestra',
      description: 'Arroz con menestra de lentejas, carne, plátano maduro y ensalada.',
      region: 'Costa',
      image: 'https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?w=400&h=300&fit=crop',
      nutrition: {
        calories: 520,
        protein: 28,
        carbs: 68,
        fat: 14
      },
      servingSize: '1 plato (400g)'
    },
    {
      id: 3,
      name: 'Fanesca',
      description: 'Sopa ceremonial de Semana Santa con 12 granos y bacalao.',
      region: 'Sierra',
      image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop',
      nutrition: {
        calories: 450,
        protein: 22,
        carbs: 42,
        fat: 20
      },
      servingSize: '1 plato (400g)'
    },
    {
      id: 4,
      name: 'Hornado',
      description: 'Cerdo asado al horno con mote, papas y aguacate.',
      region: 'Sierra',
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop',
      nutrition: {
        calories: 450,
        protein: 32,
        carbs: 28,
        fat: 22
      },
      servingSize: '1 porción (300g)'
    },
    {
      id: 5,
      name: 'Ceviche',
      description: 'Camarón marinado en limón con tomate y cebolla morada.',
      region: 'Costa',
      image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop',
      nutrition: {
        calories: 220,
        protein: 24,
        carbs: 18,
        fat: 6
      },
      servingSize: '1 porción (250g)'
    },
    {
      id: 6,
      name: 'Guatita',
      description: 'Mondongo en salsa de maní con papa y achiote.',
      region: 'Sierra',
      image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop',
      nutrition: {
        calories: 320,
        protein: 26,
        carbs: 30,
        fat: 10
      },
      servingSize: '1 plato (350g)'
    },
    {
      id: 7,
      name: 'Seco de Chivo',
      description: 'Carne de chivo guisada con cerveza y naranjilla.',
      region: 'Costa/Sierra',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
      nutrition: {
        calories: 420,
        protein: 35,
        carbs: 32,
        fat: 18
      },
      servingSize: '1 plato (400g)'
    },
    {
      id: 13,
      name: 'Maito de Tilapia',
      description: 'Pescado envuelto en hoja de bijao con especias amazónicas y asado.',
      region: 'Oriente',
      image: 'https://images.unsplash.com/photo-1535140728325-a4d3707eee61?w=400&h=300&fit=crop',
      nutrition: {
        calories: 260,
        protein: 32,
        carbs: 12,
        fat: 10
      },
      servingSize: '1 porción (280g)'
    },
    {
      id: 8,
      name: 'Bollo de Pescado',
      description: 'Pescado envuelto con verde molido en hoja de plátano.',
      region: 'Costa',
      image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&h=300&fit=crop',
      nutrition: {
        calories: 280,
        protein: 25,
        carbs: 30,
        fat: 8
      },
      servingSize: '1 bollo (200g)'
    },
    {
      id: 9,
      name: 'Fritada',
      description: 'Carne de cerdo frita con mote, tostado y aguacate.',
      region: 'Sierra',
      image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=400&h=300&fit=crop',
      nutrition: {
        calories: 480,
        protein: 30,
        carbs: 35,
        fat: 24
      },
      servingSize: '1 porción (300g)'
    },
    {
      id: 10,
      name: 'Locro de Papa',
      description: 'Sopa cremosa de papa con queso, aguacate y cilantro.',
      region: 'Sierra',
      image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop',
      nutrition: {
        calories: 280,
        protein: 12,
        carbs: 38,
        fat: 10
      },
      servingSize: '1 plato (350g)'
    },
    {
      id: 11,
      name: 'Corviche',
      description: 'Verde relleno con pescado o mariscos, frito hasta dorar.',
      region: 'Costa',
      image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop',
      nutrition: {
        calories: 320,
        protein: 18,
        carbs: 42,
        fat: 10
      },
      servingSize: '1 unidad (180g)'
    },
    {
      id: 12,
      name: 'Yahuarlocro',
      description: 'Sopa de papa con sangre de borrego y vísceras.',
      region: 'Sierra',
      image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop',
      nutrition: {
        calories: 350,
        protein: 24,
        carbs: 32,
        fat: 14
      },
      servingSize: '1 plato (350g)'
    }
  ];

  const filters = ['Todos', 'Costa', 'Sierra', 'Oriente'];

  const filteredDishes = dishes.filter(dish => {
    const matchesFilter = activeFilter === 'Todos' || dish.region === activeFilter;
    const matchesSearch = dish.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-4 md:p-6 space-y-3 md:space-y-4 pb-20">
      {/* Botón flotante para capturar foto */}
      <div className="fixed bottom-20 right-4 z-40">
        <button
          onClick={() => setShowCamera(true)}
          className="bg-[#2284AB] text-white p-4 rounded-full shadow-lg hover:bg-[#1a6a8a] transition-all animate-pulse"
        >
          <Camera size={24} />
        </button>
      </div>

      {/* Section Title */}
      <div className="mb-2 md:mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800">Platos Típicos</h2>
        <p className="text-xs md:text-sm text-gray-600">Gastronomía ecuatoriana</p>
      </div>

      {/* Banner de Detección IA */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={20} />
          <h3 className="font-bold">Detección Inteligente de Platos</h3>
        </div>
        <p className="text-sm">Toma una foto de tu comida y descubre automáticamente su información nutricional</p>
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

      {/* Filter Buttons */}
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

      {/* Dish Cards Grid */}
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
              
              {/* Calories Section */}
              <div className="bg-orange-50 rounded-lg p-2 mb-2 border border-orange-100">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <span className="text-lg">🔥</span>
                  <span className="font-bold text-orange-600 text-sm">{dish.nutrition.calories} kcal</span>
                </div>
              </div>
              
              {/* Nutrition Grid */}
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

      {filteredDishes.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <p className="text-gray-500">No hay platos que coincidan con tu búsqueda</p>
        </div>
      )}

      {/* Modal de Cámara */}
      {showCamera && (
        <CameraCapture
          onCapture={handleCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      {/* Modal de Resultado de Detección */}
      {detectionResult && (
        <DetectionResultModal
          result={detectionResult}
          onClose={() => setDetectionResult(null)}
        />
      )}

      {/* Loading Overlay */}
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
