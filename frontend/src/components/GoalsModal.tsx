import { useState, useEffect } from 'react';
import { auth } from '../services/api';
import { X, Save, Calculator } from 'lucide-react';

interface GoalsModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentUser: any;
    onUpdate: () => void;
}

const GoalsModal = ({ isOpen, onClose, currentUser, onUpdate }: GoalsModalProps) => {
    const [formData, setFormData] = useState({
        target_calories: 2000,
        target_protein: 150,
        target_carbs: 250,
        target_fats: 65,
        goal_type: 'maintain'
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (currentUser) {
            setFormData({
                target_calories: currentUser.target_calories || 2000,
                target_protein: currentUser.target_protein || 150,
                target_carbs: currentUser.target_carbs || 250,
                target_fats: currentUser.target_fats || 65,
                goal_type: currentUser.goal_type || 'maintain'
            });
        }
    }, [currentUser, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name.startsWith('target') ? Number(value) : value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await auth.updateProfile(formData);
            onUpdate();
            onClose();
        } catch (error) {
            console.error('Error updating goals:', error);
            alert('Error al actualizar metas');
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
                        <Calculator className="w-5 h-5 text-[#0033A0]" />
                        Editar Metas
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Objetivo Principal</label>
                        <select
                            name="goal_type"
                            value={formData.goal_type}
                            onChange={handleChange}
                            className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0033A0]/20 focus:border-[#0033A0] outline-none transition-all"
                        >
                            <option value="loss">Bajar de peso</option>
                            <option value="maintain">Mantener peso</option>
                            <option value="gain">Subir de peso</option>
                            <option value="diabetes">Controlar nivel de azúcar</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Calorías Diarias (kcal)</label>
                            <input
                                type="number"
                                name="target_calories"
                                value={formData.target_calories}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0033A0]/20 focus:border-[#0033A0] outline-none transition-all font-semibold text-gray-800"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Proteína (g)</label>
                            <input
                                type="number"
                                name="target_protein"
                                value={formData.target_protein}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Carbos (g)</label>
                            <input
                                type="number"
                                name="target_carbs"
                                value={formData.target_carbs}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500 outline-none transition-all"
                            />
                        </div>

                        <div className="col-span-2">
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Grasas (g)</label>
                            <input
                                type="number"
                                name="target_fats"
                                value={formData.target_fats}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#0033A0] hover:bg-[#1a6b8c] text-white py-3.5 rounded-xl font-bold shadow-lg shadow-blue-900/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    Guardar Cambios
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default GoalsModal;
