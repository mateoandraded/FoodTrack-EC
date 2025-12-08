import { useState, useEffect } from 'react';
import { X, Check, Edit3 } from 'lucide-react';

interface DetectedMeal {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
  imageUrl?: string;
}

interface MealVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  detectedMeal: DetectedMeal | null;
  onConfirm: (mealData: DetectedMeal) => void;
  imagePreview?: string;
}

const MealVerificationModal = ({ 
  isOpen, 
  onClose, 
  detectedMeal, 
  onConfirm,
  imagePreview 
}: MealVerificationModalProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedMeal, setEditedMeal] = useState<DetectedMeal | null>(null);

  useEffect(() => {
    if (detectedMeal) {
      setEditedMeal({ ...detectedMeal });
      setIsEditing(false);
    }
  }, [detectedMeal]);

  if (!isOpen || !detectedMeal || !editedMeal) return null;

  const handleChange = (field: keyof DetectedMeal, value: string | number) => {
    setEditedMeal(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        [field]: typeof prev[field] === 'number' ? Number(value) : value
      };
    });
  };

  const handleConfirm = () => {
    if (editedMeal) {
      onConfirm(editedMeal);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden scale-100 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        {/* Header con imagen */}
        <div className="relative">
          {imagePreview && (
            <div className="h-48 overflow-hidden">
              <img 
                src={imagePreview} 
                alt="Comida capturada" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
          )}
          <button 
            onClick={onClose}
            className="absolute top-3 right-3 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all"
          >
            <X className="w-5 h-5 text-gray-700" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              {isEditing ? 'Editar Plato' : 'Plato Detectado'}
            </h2>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                isEditing 
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                  : 'bg-[#0033A0]/10 text-[#0033A0] hover:bg-[#0033A0]/20'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              {isEditing ? 'Cancelar' : 'Editar'}
            </button>
          </div>

          {/* Mensaje informativo */}
          {!isEditing && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
              <p className="text-blue-800 text-sm">
                Verifica que la información sea correcta. Si hay algún error, puedes editarlo antes de guardar.
              </p>
            </div>
          )}

          {/* Nombre del plato */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Nombre del Plato
            </label>
            {isEditing ? (
              <input
                type="text"
                value={editedMeal.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0033A0]/20 focus:border-[#0033A0] outline-none transition-all text-lg font-semibold"
                placeholder="Nombre del plato"
              />
            ) : (
              <div className="p-3 bg-gray-50 rounded-xl">
                <span className="text-lg font-semibold text-gray-800">{editedMeal.name}</span>
              </div>
            )}
          </div>

          {/* Información Nutricional */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Información Nutricional (por porción)
            </label>
            
            <div className="grid grid-cols-2 gap-3">
              {/* Calorías */}
              <div className="col-span-2">
                <div className={`p-3 rounded-xl border ${isEditing ? 'border-gray-200' : 'bg-orange-50 border-orange-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">🔥 Calorías</span>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editedMeal.calories}
                        onChange={(e) => handleChange('calories', e.target.value)}
                        className="w-24 p-1.5 rounded-lg border border-gray-200 text-right font-bold text-orange-600 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none"
                      />
                    ) : (
                      <span className="font-bold text-orange-600 text-lg">{editedMeal.calories} kcal</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Proteína */}
              <div className={`p-3 rounded-xl border ${isEditing ? 'border-gray-200' : 'bg-red-50 border-red-200'}`}>
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500">🥩 Proteína</span>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editedMeal.protein}
                      onChange={(e) => handleChange('protein', e.target.value)}
                      className="w-full p-1.5 rounded-lg border border-gray-200 font-bold text-red-600 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none mt-1"
                    />
                  ) : (
                    <span className="font-bold text-red-600">{editedMeal.protein}g</span>
                  )}
                </div>
              </div>

              {/* Carbohidratos */}
              <div className={`p-3 rounded-xl border ${isEditing ? 'border-gray-200' : 'bg-yellow-50 border-yellow-200'}`}>
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500">🌾 Carbohidratos</span>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editedMeal.carbs}
                      onChange={(e) => handleChange('carbs', e.target.value)}
                      className="w-full p-1.5 rounded-lg border border-gray-200 font-bold text-yellow-600 focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500 outline-none mt-1"
                    />
                  ) : (
                    <span className="font-bold text-yellow-600">{editedMeal.carbs}g</span>
                  )}
                </div>
              </div>

              {/* Grasas */}
              <div className={`p-3 rounded-xl border col-span-2 ${isEditing ? 'border-gray-200' : 'bg-blue-50 border-blue-200'}`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">💧 Grasas</span>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editedMeal.fats}
                      onChange={(e) => handleChange('fats', e.target.value)}
                      className="w-24 p-1.5 rounded-lg border border-gray-200 text-right font-bold text-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                    />
                  ) : (
                    <span className="font-bold text-blue-600">{editedMeal.fats}g</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-all"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 py-3 px-4 rounded-xl bg-[#0033A0] text-white font-semibold hover:bg-[#002080] transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <Check className="w-5 h-5" />
              {isEditing ? 'Guardar Cambios' : 'Confirmar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MealVerificationModal;
