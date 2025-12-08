import type { DetectionResult } from '../services/mealService';
import { X, Check } from 'lucide-react';

interface Props {
  result: DetectionResult;
  onClose: () => void;
}

export default function DetectionResultModal({ result, onClose }: Props) {
  const { meal, detection } = result;
  const rag = detection.rag;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 rounded-t-xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Check size={24} />
              <h2 className="text-xl font-bold">¡Plato Detectado!</h2>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded">
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Image */}
        {meal.photo && (
          <img
            src={meal.photo}
            alt={meal.description}
            className="w-full h-48 object-cover"
          />
        )}

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Dish Name */}
          <div>
            <h3 className="text-2xl font-bold text-gray-800">
              {rag?.name || meal.description}
            </h3>
            <p className="text-sm text-gray-500">
              Modo de detección: {detection.mode}
            </p>
            {detection.yolo?.labels && detection.yolo.labels.length > 0 && (
              <p className="text-xs text-gray-400 mt-1">
                Detectado: {detection.yolo.labels.join(', ')}
              </p>
            )}
          </div>

          {/* Macros */}
          {rag?.macros && (
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Información Nutricional</h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-orange-50 p-3 rounded-lg border border-orange-100">
                  <p className="text-xs text-gray-600">Calorías</p>
                  <p className="text-lg font-bold text-orange-600">{Math.round(rag.macros.calorias)} kcal</p>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                  <p className="text-xs text-gray-600">Proteína</p>
                  <p className="text-lg font-bold text-blue-600">{Math.round(rag.macros.proteina)}g</p>
                </div>
                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                  <p className="text-xs text-gray-600">Carbohidratos</p>
                  <p className="text-lg font-bold text-yellow-600">{Math.round(rag.macros.carbohidratos)}g</p>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg border border-purple-100">
                  <p className="text-xs text-gray-600">Grasas</p>
                  <p className="text-lg font-bold text-purple-600">{Math.round(rag.macros.grasas)}g</p>
                </div>
              </div>
            </div>
          )}

          {/* AI Analysis */}
          {rag?.analysis && (
            <div className="bg-blue-50 p-3 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">Análisis Nutricional</h4>
              <p className="text-sm text-gray-600 whitespace-pre-line">{rag.analysis}</p>
            </div>
          )}

          {/* Success Message */}
          <div className="bg-green-50 p-3 rounded-lg border border-green-200">
            <p className="text-sm text-green-700 text-center">
              ✓ Comida guardada exitosamente en tu historial
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 bg-[#0033A0] text-white py-3 rounded-lg font-semibold hover:bg-[#1a6a8a] transition-colors"
            >
              Ver en Mi Historial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
