def get_user_goals(user):
    """
    Devuelve las metas nutricionales del usuario en un diccionario unificado.
    """
    return {
        'calories': getattr(user, 'target_calories', 2000),
        'protein': getattr(user, 'target_protein', 150),
        'carbs': getattr(user, 'target_carbs', 250),
        'fats': getattr(user, 'target_fats', 65),
        'fiber': getattr(user, 'target_fiber', 25)
    }
