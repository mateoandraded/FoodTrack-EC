import rag_core
import time

def test_rag_system():
    print("--- Iniciando Test del Sistema RAG ---")
    
    # 1. Prueba de Búsqueda General
    query = "Sopa de carne con verduras"
    print(f"\nBuscando: '{query}'...")
    results = rag_core.search_nutrition(query, top_k=3)
    
    if not results:
        print("ADVERTENCIA: No se encontraron resultados. ¿Ya ejecutaste build_rag_db.py?")
    else:
        for i, res in enumerate(results):
            print(f"Result {i+1}: {res['nombre']} (Score: {res['score']:.4f})")
            print(f"   Macros: {res['macros']}")

    # 2. Prueba de Enriquecimiento (Búsqueda Exacta/Semántica)
    food_name = "Bolón de Verde Mixto"
    print(f"\nEnriqueciendo: '{food_name}'...")
    enriched = rag_core.enrich_meal(food_name)
    
    if enriched:
        print(f"Encontrado: {enriched['nombre']} ({enriched['match_type']})")
        print(f"   Macros: {enriched['macros']}")
    else:
        print("No se encontró el alimento.")

    # 3. Prueba de algo que no existe (Semántica debería dar algo cercano)
    unknown_food = "Hamburguesa de lentejas" # Quizás encuentre menestra o algo vegetariano
    print(f"\nBuscando algo nuevo: '{unknown_food}'...")
    enriched_unknown = rag_core.enrich_meal(unknown_food)
    if enriched_unknown:
        print(f"Sugerencia más cercana: {enriched_unknown['nombre']}")
    else:
        print("Nada cercano encontrado.")

if __name__ == "__main__":
    test_rag_system()
