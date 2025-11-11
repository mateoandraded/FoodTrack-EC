# scripts/tests_rag.py
import time
from rag_core import search_nutrition, enrich_meal

TEST_QUERIES = [
    "platos de mariscos con yuca",
    "sopa con yuca y pescado",
    "recetas con arroz y frejoles y carne",
    "platos con plátano verde y queso",
    "postres tradicionales",
    "sopas con maní y mariscos",
    "comida baja en calorías con pollo",
    "entradas fritas con pescado",
    "platos con choclo",
    "recetas con mucha proteina res"
]

def run_tests():
    print("Iniciando pruebas RAG (10 queries)...")
    all_ok = True
    for q in TEST_QUERIES:
        t0 = time.time()
        results = search_nutrition(q, top_k=5)
        dt = time.time() - t0
        print(f"\nQuery: {q!r}  (t={dt:.3f}s)  -> resultados: {len(results)}")
        for i, r in enumerate(results, 1):
            print(f" {i}. {r['nombre']} | {r['Tipo_Proteina']} | {r['Tipo_Plato']} | score={r['relevance_score']:.4f}")
        if dt > 2.0:
            print("  WARNING: query tardó más de 2s (criterio de aceptación < 2s).")
            all_ok = False

    # Enrich tests
    for example in ["Encebollado", "Hornado"]:
        t0 = time.time()
        enr = enrich_meal(example)
        dt = time.time() - t0
        print(f"\nEnrich: {example} (t={dt:.3f}s)")
        if enr:
            print(f"  nombre: {enr['nombre']} | tipo: {enr['Tipo_Proteina']} - {enr['Tipo_Plato']}")
            print(f"  calorias: {enr['nutricion']['calorias']} | proteina: {enr['nutricion']['proteina']}")
        else:
            print("  No se encontró información para ese plato.")

    print("\nPruebas finalizadas. ¿Relevancia y tiempos aceptables?")

if __name__ == "__main__":
    run_tests()
