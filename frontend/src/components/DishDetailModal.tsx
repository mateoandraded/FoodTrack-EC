import { X } from 'lucide-react';
import { useState } from 'react';

interface DishDetailModalProps {
  dish: any;
  onClose: () => void;
}

const DishDetailModal = ({ dish, onClose }: DishDetailModalProps) => {
  const [activeTab, setActiveTab] = useState<'nutricion' | 'acerca'>('nutricion');

  const calculateCaloriePercentage = (calories: number) => {
    const dailyGoal = 2000;
    return Math.round((calories / dailyGoal) * 100);
  };

  // Determinar el macronutriente más fuerte
  const getMacroStrength = () => {
    const macros = {
      protein: dish.nutrition.protein,
      carbs: dish.nutrition.carbs,
      fat: dish.nutrition.fat,
    };
    
    const maxMacro = Math.max(macros.protein, macros.carbs, macros.fat);
    
    if (macros.protein === maxMacro) {
      return {
        name: 'Alto en Proteína',
        description: 'Excelente fuente de proteína. Ideal para construcción muscular y recuperación.',
        color: 'bg-blue-50 border-blue-200 text-blue-900',
        icon: '💪'
      };
    } else if (macros.carbs === maxMacro) {
      return {
        name: 'Alto en Carbohidratos',
        description: 'Buena fuente de energía. Perfecto para antes o después del ejercicio.',
        color: 'bg-yellow-50 border-yellow-200 text-yellow-900',
        icon: '⚡'
      };
    } else {
      return {
        name: 'Alto en Grasas',
        description: 'Rica en grasas saludables. Proporciona saciedad y nutrientes esenciales.',
        color: 'bg-purple-50 border-purple-200 text-purple-900',
        icon: '🥑'
      };
    }
  };

  const macroStrength = getMacroStrength();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end md:items-center justify-center p-4">
      <div className="bg-white rounded-t-3xl md:rounded-lg w-full md:max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header - Using Blue Instead of Green */}
        <div className="relative h-40 md:h-48 bg-gradient-to-b from-[#0033A0] to-[#4F7DDB] text-white p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-semibold">Identificado con éxito</p>
              <h2 className="text-3xl font-bold mt-2">{dish.name}</h2>
              <p className="text-blue-100 mt-1">{dish.confidence}% de confianza</p>
            </div>
            <button
              onClick={onClose}
              className="bg-white/20 hover:bg-white/30 rounded-full p-2 transition"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b sticky top-0 bg-white">
          <button
            onClick={() => setActiveTab('nutricion')}
            className={`flex-1 px-4 py-3 text-center font-semibold text-sm transition-colors ${
              activeTab === 'nutricion'
                ? 'border-b-2 border-[#0033A0] text-[#0033A0]'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Nutrición
          </button>
          <button
            onClick={() => setActiveTab('acerca')}
            className={`flex-1 px-4 py-3 text-center font-semibold text-sm transition-colors ${
              activeTab === 'acerca'
                ? 'border-b-2 border-[#0033A0] text-[#0033A0]'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Acerca de
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {activeTab === 'nutricion' && (
            <>
              {/* Información Nutricional */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4">Información Nutricional</h3>
                
                {/* Calorías */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-gray-700">Calorías</label>
                    <span className="text-lg font-bold text-gray-800">{Math.round(dish.nutrition.calories)} kcal</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-black h-3 rounded-full"
                      style={{ width: `${calculateCaloriePercentage(dish.nutrition.calories)}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{calculateCaloriePercentage(dish.nutrition.calories)}% de la ingesta diaria recomendada (2000 kcal)</p>
                </div>

                {/* Proteínas */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-gray-700">Proteínas</label>
                    <span className="text-lg font-bold text-[#0033A0]">{Math.round(dish.nutrition.protein)} g</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div className="bg-[#0033A0] h-3 rounded-full" style={{ width: `${(dish.nutrition.protein / 150) * 100}%` }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{Math.round((dish.nutrition.protein / 150) * 100)}% de la ingesta recomendada (150g)</p>
                </div>

                {/* Carbohidratos */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-gray-700">Carbohidratos</label>
                    <span className="text-lg font-bold text-yellow-600">{Math.round(dish.nutrition.carbs)} g</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div className="bg-yellow-600 h-3 rounded-full" style={{ width: `${(dish.nutrition.carbs / 250) * 100}%` }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{Math.round((dish.nutrition.carbs / 250) * 100)}% de la ingesta recomendada (250g)</p>
                </div>

                {/* Grasas */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-gray-700">Grasas</label>
                    <span className="text-lg font-bold text-purple-600">{Math.round(dish.nutrition.fat)} g</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div className="bg-purple-600 h-3 rounded-full" style={{ width: `${(dish.nutrition.fat / 65) * 100}%` }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{Math.round((dish.nutrition.fat / 65) * 100)}% de la ingesta recomendada (65g)</p>
                </div>

                {/* Fibra */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-gray-700">Fibra</label>
                    <span className="text-lg font-bold text-green-600">{Math.round(dish.nutrition.fiber)} g</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div className="bg-green-600 h-3 rounded-full" style={{ width: `${(dish.nutrition.fiber / 30) * 100}%` }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{Math.round((dish.nutrition.fiber / 30) * 100)}% de la ingesta recomendada (30g)</p>
                </div>
              </div>

              {/* Ingredientes Principales */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">Ingredientes Principales</h3>
                <div className="flex flex-wrap gap-2">
                  {dish.ingredients.map((ingredient: string, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm font-semibold border border-orange-200">
                      {ingredient}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'acerca' && (
            <>
              {/* Fortaleza Nutricional */}
              <div className={`border rounded-lg p-4 ${macroStrength.color}`}>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{macroStrength.icon}</span>
                  <div>
                    <h3 className="font-bold text-base mb-1">{macroStrength.name}</h3>
                    <p className="text-sm leading-relaxed">{macroStrength.description}</p>
                  </div>
                </div>
              </div>

              {/* Descripción General */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">Acerca del Plato</h3>
                <p className="text-gray-700 leading-relaxed mb-4">{dish.description}</p>
              </div>

              {/* Análisis de Macronutrientes */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">Análisis Detallado</h3>
                <div className="space-y-3">
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-gray-700">Proteína</span>
                      <span className="text-sm text-[#0033A0] font-bold">{Math.round(dish.nutrition.protein)}g</span>
                    </div>
                    <p className="text-xs text-gray-600">
                      {dish.nutrition.protein >= 25 ? '✓ Excelente aporte proteico - ideal para músculos y recuperación' : dish.nutrition.protein >= 15 ? '✓ Buen aporte proteico' : '○ Aporte moderado de proteína'}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-gray-700">Carbohidratos</span>
                      <span className="text-sm text-yellow-600 font-bold">{Math.round(dish.nutrition.carbs)}g</span>
                    </div>
                    <p className="text-xs text-gray-600">
                      {dish.nutrition.carbs >= 40 ? '✓ Alto en energía - excelente para actividad física' : dish.nutrition.carbs >= 25 ? '✓ Energía moderada' : '○ Aporte bajo en carbohidratos'}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-gray-700">Grasas</span>
                      <span className="text-sm text-purple-600 font-bold">{Math.round(dish.nutrition.fat)}g</span>
                    </div>
                    <p className="text-xs text-gray-600">
                      {dish.nutrition.fat >= 15 ? '✓ Rica en grasas - buena para saciedad' : dish.nutrition.fat >= 8 ? '✓ Grasas moderadas' : '○ Aporte bajo en grasas'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tamaño de Porción e Información */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <div>
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold text-gray-900">Tamaño de porción: </span>
                    {dish.servingSize}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold text-gray-900">Fecha de análisis: </span>
                    {dish.date.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Botón Cerrar */}
          <button
            onClick={onClose}
            className="w-full bg-[#0033A0] hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition mb-4"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default DishDetailModal;
