import { X, Clock, Flame, Utensils } from "lucide-react";
import { useEffect, useState } from "react";

interface Meal {
    id: number;
    name: string;
    description: string;
    calories: number;
    time: string; // "Hace 2h" o hora exacta
    image: string;
    meal_type: string;
    nutrition?: {
        protein: number;
        carbs: number;
        fat: number;
    };
}

interface DayDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    date: string; // "Lunes, 07/04/2025"
    meals: Meal[];
}

export default function DayDetailsModal({ isOpen, onClose, date, meals }: DayDetailsModalProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsVisible(true);
        } else {
            setTimeout(() => setIsVisible(false), 300);
        }
    }, [isOpen]);

    if (!isVisible && !isOpen) return null;

    // Calcular totales del día
    const totalCalories = meals.reduce((acc, meal) => acc + meal.calories, 0);
    const totalProtein = meals.reduce((acc, meal) => acc + (meal.nutrition?.protein || 0), 0);
    const totalCarbs = meals.reduce((acc, meal) => acc + (meal.nutrition?.carbs || 0), 0);
    const totalFats = meals.reduce((acc, meal) => acc + (meal.nutrition?.fat || 0), 0);

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"
                }`}
        >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div
                className={`bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden transform transition-all duration-300 ${isOpen ? "scale-100 translate-y-0" : "scale-95 translate-y-4"
                    }`}
            >
                {/* Header */}
                <div className="bg-[#0033A0] p-6 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-xl"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold capitalize">{date}</h2>
                            <p className="text-blue-100 mt-1 flex items-center">
                                <Utensils className="w-4 h-4 mr-1" /> {meals.length} Comidas registradas
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Daily Summary in Header */}
                    <div className="mt-6 grid grid-cols-4 gap-2 text-center bg-white/10 rounded-xl p-3 backdrop-blur-md">
                        <div>
                            <p className="text-xs text-blue-100 uppercase font-semibold tracking-wider">Calorías</p>
                            <p className="text-lg font-bold">{Math.round(totalCalories)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-blue-100 uppercase font-semibold tracking-wider">Prot</p>
                            <p className="text-lg font-bold">{Math.round(totalProtein)}g</p>
                        </div>
                        <div>
                            <p className="text-xs text-blue-100 uppercase font-semibold tracking-wider">Carbs</p>
                            <p className="text-lg font-bold">{Math.round(totalCarbs)}g</p>
                        </div>
                        <div>
                            <p className="text-xs text-blue-100 uppercase font-semibold tracking-wider">Grasas</p>
                            <p className="text-lg font-bold">{Math.round(totalFats)}g</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(85vh-200px)] space-y-4 bg-gray-50">
                    {meals.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">
                            <p>No hay comidas registradas para este día.</p>
                        </div>
                    ) : (
                        meals.map((meal) => (
                            <div key={meal.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-4 transition-transform hover:scale-[1.01]">
                                {/* Image */}
                                <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                                    <img
                                        src={meal.image}
                                        alt={meal.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop';
                                        }}
                                    />
                                </div>

                                {/* Details */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-gray-800 text-lg line-clamp-1">{meal.name}</h3>
                                            <p className="text-xs text-gray-500 flex items-center mt-1">
                                                <Clock className="w-3 h-3 mr-1" />
                                                {meal.time}
                                                <span className="mx-2">•</span>
                                                <span className="capitalize bg-gray-100 px-2 py-0.5 rounded text-gray-600">{meal.meal_type || 'Comida'}</span>
                                            </p>
                                        </div>
                                        <div className="flex items-center text-orange-500 font-bold bg-orange-50 px-2 py-1 rounded-lg">
                                            <Flame className="w-4 h-4 mr-1" />
                                            {Math.round(meal.calories)}
                                        </div>
                                    </div>

                                    {/* Macros Grid */}
                                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                                        <div className="bg-red-50 text-red-700 p-1.5 rounded text-center">
                                            <span className="block font-bold">{Math.round(meal.nutrition?.protein || 0)}g</span>
                                            <span className="opacity-75 text-[10px]">Proteínas</span>
                                        </div>
                                        <div className="bg-amber-50 text-amber-700 p-1.5 rounded text-center">
                                            <span className="block font-bold">{Math.round(meal.nutrition?.carbs || 0)}g</span>
                                            <span className="opacity-75 text-[10px]">Carbs</span>
                                        </div>
                                        <div className="bg-emerald-50 text-emerald-700 p-1.5 rounded text-center">
                                            <span className="block font-bold">{Math.round(meal.nutrition?.fat || 0)}g</span>
                                            <span className="opacity-75 text-[10px]">Grasas</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
