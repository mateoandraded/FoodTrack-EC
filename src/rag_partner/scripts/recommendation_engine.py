import random
import analytics_engine
import rag_core

def get_smart_recommendations(df, user_goals):
    """
    Analiza la dieta del usuario y genera 5 recomendaciones de platos específicos
    usando RAG, evitando opciones vegetarianas por defecto si se busca proteína animal.
    """
    
    # 1. Analizar Datos
    metrics = analytics_engine.analyze_weekly(df)
    patterns = analytics_engine.detect_patterns(df, metrics, user_goals)
    
    recommendations = []
    
    # Si no hay patrones negativos, sugerir mantenimiento
    if not patterns:
        queries = [
            "Plato equilibrado ecuatoriano delicioso",
            "Comida típica balanceada",
            "Almuerzo nutritivo con proteína y carbohidratos"
        ]
        query = random.choice(queries)
        print(f"[INFO] Dieta balanceada. Buscando variedad: '{query}'")
        results = rag_core.search_nutrition(query, top_k=5)
        return _format_results(results, "Mantener Balance")

    # 2. Generar Estrategia de Búsqueda basada en Patrones
    # Priorizamos el patrón más severo
    patterns.sort(key=lambda x: 0 if x['severity'] == 'high' else 1)
    main_pattern = patterns[0]
    
    search_queries = []
    reason = ""

    if main_pattern['type'] == 'low_protein':
        reason = "Bajo en Proteína"
        # Variación de queries (Sin vegetariano)
        search_queries = [
            "Plato fuerte con mucha carne de res o cerdo",
            "Comida rica en pollo o pavo",
            "Pescado o mariscos alto en proteína",
            "Estofado de carne ecuatoriano",
            "Plato con huevos o lácteos y carne"
        ]
        
    elif main_pattern['type'] == 'high_carbs':
        reason = "Control de Carbohidratos"
        search_queries = [
            "Plato ligero bajo en carbohidratos con proteína",
            "Sopa o crema de vegetales con carne",
            "Ensalada completa con pollo o atún",
            "Ceviche o plato frío bajo en harina",
            "Carne o pescado con vegetales"
        ]
        
    elif main_pattern['type'] == 'low_fiber':
        reason = "Aumentar Fibra"
        search_queries = [
            "Sopa de granos o legumbres con carne",
            "Plato con menestra y vegetales",
            "Comida con mucha fibra y vegetales",
            "Locro o sopa espesa nutritiva",
            "Plato tradicional con verduras"
        ]
        
    elif main_pattern['type'] == 'high_fat':
        reason = "Reducir Grasas"
        search_queries = [
            "Plato cocinado al vapor o plancha bajo en grasa",
            "Ceviche fresco de pescado",
            "Sopa ligera sin grasa",
            "Pollo o pescado sudado saludable",
            "Comida horneada baja en aceite"
        ]
        
    else:
        # Fallback
        reason = "Mejorar Nutrición"
        search_queries = ["Plato nutritivo y saludable ecuatoriano"]

    # 3. Ejecutar Búsqueda (Rotación Aleatoria para variedad)
    # Seleccionamos una query principal pero pedimos más resultados para filtrar
    selected_query = random.choice(search_queries)
    print(f"[INFO] Patrón detectado: {reason}. Buscando: '{selected_query}'")
    
    # Pedimos un poco más de 5 para poder filtrar si salen repetidos o irrelevantes
    raw_results = rag_core.search_nutrition(selected_query, top_k=8)
    
    # 4. Filtrar y Formatear (Top 5 únicos)
    final_recs = _format_results(raw_results[:5], reason)
    
    return final_recs

def _format_results(results, reason):
    formatted = []
    seen_names = set()
    
    for res in results:
        name = res['nombre']
        if name in seen_names:
            continue
        seen_names.add(name)
        
        formatted.append({
            "plato": name,
            "motivo": reason,
            "macros": res['macros'],
            "score_relevancia": res['score']
        })
    return formatted
