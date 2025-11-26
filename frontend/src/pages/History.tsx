import { useState } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import DishDetailModal from '../components/DishDetailModal';

const History = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDish, setSelectedDish] = useState<any>(null);

  const historyItems = [
    {
      id: 1,
      name: 'Encebollado',
      description: 'Sopa de pescado albacora con yuca, tomate y cebolla encurtida.',
      confidence: 94,
      calories: 380,
      time: 'Hace 2h',
      date: new Date(Date.now() - 2 * 60 * 60 * 1000),
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=100&h=100&fit=crop',
      nutrition: {
        calories: 380,
        protein: 28,
        carbs: 35,
        fat: 12,
        fiber: 6
      },
      ingredients: ['Pescado', 'Yuca', 'Cebolla', 'Tomate', 'Limón'],
      servingSize: '1 plato (350g)'
    },
    {
      id: 2,
      name: 'Ceviche',
      description: 'Camarón marinado en limón con tomate y cebolla morada.',
      confidence: 91,
      calories: 220,
      time: 'Ayer',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000),
      image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=100&h=100&fit=crop',
      nutrition: {
        calories: 220,
        protein: 24,
        carbs: 18,
        fat: 6,
        fiber: 3
      },
      ingredients: ['Camarón', 'Limón', 'Tomate', 'Cebolla', 'Cilantro'],
      servingSize: '1 porción (250g)'
    },
    {
      id: 3,
      name: 'Hornado',
      description: 'Cerdo asado al horno con mote, papas y aguacate.',
      confidence: 88,
      calories: 450,
      time: 'Hace 2 días',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=100&h=100&fit=crop',
      nutrition: {
        calories: 450,
        protein: 32,
        carbs: 28,
        fat: 22,
        fiber: 4
      },
      ingredients: ['Cerdo', 'Mote', 'Papas', 'Aguacate', 'Ají'],
      servingSize: '1 porción (300g)'
    },
    {
      id: 4,
      name: 'Guatita',
      description: 'Mondongo en salsa de maní con papa y achiote.',
      confidence: 86,
      calories: 320,
      time: 'Hace 3 días',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=100&h=100&fit=crop',
      nutrition: {
        calories: 320,
        protein: 26,
        carbs: 30,
        fat: 10,
        fiber: 5
      },
      ingredients: ['Mondongo', 'Maní', 'Papa', 'Achiote', 'Cebolla'],
      servingSize: '1 plato (350g)'
    }
  ];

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

  return (
    <div className="p-4 space-y-4 pb-20">
      {/* Aviso de datos de ejemplo */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 flex items-start space-x-3">
        <svg className="w-5 h-5 text-purple-600 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p className="text-sm font-semibold text-purple-800">Visualizando Datos de Ejemplo</p>
          <p className="text-xs text-purple-700 mt-1">
            Estos son datos de muestra. Registra tus comidas para ver tus estadísticas reales.
          </p>
        </div>
      </div>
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

      {filteredHistory.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <p className="text-gray-500">No hay platos encontrados</p>
        </div>
      )}

      {/* Modal de Detalles del Plato */}
      {selectedDish && <DishDetailModal dish={selectedDish} onClose={() => setSelectedDish(null)} />}
    </div>
  );
};

export default History;
