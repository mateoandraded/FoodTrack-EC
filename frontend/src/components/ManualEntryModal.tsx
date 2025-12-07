import { useState } from 'react';
import { meals } from '../services/api';
import { X, Check, Utensils, Flame } from 'lucide-react';

interface ManualEntryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const ManualEntryModal = ({ isOpen, onClose, onSuccess }: ManualEntryModalProps) => {
    const [formData, setFormData] = useState({
        description: '',
        estimated_calories: '',
        estimated_protein: '',
        estimated_carbs: '',
        estimated_fats: '',
        meal_type: 'snack',
        eaten_at: new Date().toISOString().slice(0, 16) // Format for datetime-local
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.description) return;

        setLoading(true);
        try {
            const payload = new FormData();
            payload.append('description', formData.description);
            payload.append('meal_type', formData.meal_type);
            payload.append('eaten_at', new Date(formData.eaten_at).toISOString());

            // Add optional macros if present
            if (formData.estimated_calories) payload.append('estimated_calories', formData.estimated_calories);
            if (formData.estimated_protein) payload.append('estimated_protein', formData.estimated_protein);
            if (formData.estimated_carbs) payload.append('estimated_carbs', formData.estimated_carbs);
            if (formData.estimated_fats) payload.append('estimated_fats', formData.estimated_fats);

            await meals.create(payload);
            onSuccess();
            onClose();
            // Reset form
            setFormData({
                description: '',
                estimated_calories: '',
                estimated_protein: '',
                estimated_carbs: '',
                estimated_fats: '',
                meal_type: 'snack',
                eaten_at: new Date().toISOString().slice(0, 16)
            });
        } catch (error) {
            console.error('Error creating manual meal:', error);
            alert('Error al guardar la comida');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden scale-100 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <Utensils className="w-5 h-5 text-[#2284AB]" />
                        Entrada Manual
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Nombre de la Comida *</label>
                        <input
                            type="text"
                            name="description"
                            required
                            placeholder="Ej: Avena con frutas"
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#2284AB]/20 focus:border-[#2284AB] outline-none transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Tipo de Comida</label>
                            <select
                                name="meal_type"
                                value={formData.meal_type}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-[#2284AB]/20 focus:border-[#2284AB] outline-none transition-all"
                            >
                                <option value="breakfast">Desayuno</option>
                                <option value="lunch">Almuerzo</option>
                                <option value="dinner">Cena</option>
                                <option value="snack">Snack</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Fecha y Hora</label>
                            <input
                                type="datetime-local"
                                name="eaten_at"
                                value={formData.eaten_at}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#2284AB]/20 focus:border-[#2284AB] outline-none transition-all text-sm"
                            />
                        </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-2 mb-3 text-gray-700 font-medium">
                            <Flame className="w-4 h-4 text-orange-500" />
                            Macros Estimados
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Calorías (kcal)</label>
                                <input
                                    type="number"
                                    name="estimated_calories"
                                    placeholder="0"
                                    value={formData.estimated_calories}
                                    onChange={handleChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:border-[#2284AB] outline-none text-right"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Proteínas (g)</label>
                                <input
                                    type="number"
                                    name="estimated_protein"
                                    placeholder="0"
                                    value={formData.estimated_protein}
                                    onChange={handleChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:border-red-500 outline-none text-right"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Carbohidratos (g)</label>
                                <input
                                    type="number"
                                    name="estimated_carbs"
                                    placeholder="0"
                                    value={formData.estimated_carbs}
                                    onChange={handleChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:border-yellow-500 outline-none text-right"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Grasas (g)</label>
                                <input
                                    type="number"
                                    name="estimated_fats"
                                    placeholder="0"
                                    value={formData.estimated_fats}
                                    onChange={handleChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-200 focus:border-green-500 outline-none text-right"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#2284AB] hover:bg-[#1a6b8c] text-white py-3.5 rounded-xl font-bold shadow-lg shadow-blue-900/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Check className="w-5 h-5" />
                                    Guardar Comida
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ManualEntryModal;
