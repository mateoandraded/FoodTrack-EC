
import pandas as pd
import os

# Rutas
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(BASE_DIR, "..", "data", "processed", "new_ecuadorian_foods_clean.csv")

# Datos de los 21 Platos VGG (Estimaciones Nutricionales Estándar)
VGG_DISHES = [
    {"nombre": "Arroz con menestra y carne", "calorias": 750, "proteina": 35, "carbohidratos": 90, "grasas": 25, "fibra": 12, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Res", "contenido": "Arroz blanco, menestra de lentejas o frejol, carne asada, patacones"},
    {"nombre": "Arroz con menestra y carne frita", "calorias": 850, "proteina": 35, "carbohidratos": 90, "grasas": 38, "fibra": 12, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Res", "contenido": "Arroz blanco, menestra de lentejas o frejol, carne frita en aceite"},
    {"nombre": "Bolón de verde", "calorias": 520, "proteina": 12, "carbohidratos": 55, "grasas": 32, "fibra": 4, "Tipo_Plato": "Desayuno", "Tipo_Proteina": "Cerdo/Queso", "contenido": "Plátano verde majado, queso o chicharrón, frito o asado"},
    {"nombre": "Caldo de bola", "calorias": 480, "proteina": 22, "carbohidratos": 60, "grasas": 18, "fibra": 6, "Tipo_Plato": "Sopa", "Tipo_Proteina": "Res", "contenido": "Caldo de carne, bola de plátano rellena de carne y huevo, maní"},
    {"nombre": "Caldo de salchicha", "calorias": 580, "proteina": 28, "carbohidratos": 45, "grasas": 35, "fibra": 3, "Tipo_Plato": "Sopa", "Tipo_Proteina": "Cerdo", "contenido": "Vísceras de cerdo, sangre, arroz, verde, especias, manguera"},
    {"nombre": "Ceviche manabita", "calorias": 350, "proteina": 28, "carbohidratos": 35, "grasas": 12, "fibra": 2, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Pescado/Mariscos", "contenido": "Pescado o camarón, limón, cebolla, maní, chifles, mostaza, salsa de tomate"},
    {"nombre": "Churrasco ecuatoriano", "calorias": 950, "proteina": 45, "carbohidratos": 110, "grasas": 45, "fibra": 8, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Res", "contenido": "Carne asada, huevo frito, papas fritas, arroz, ensalada, aguacate"},
    {"nombre": "Encebollado ecuatoriano", "calorias": 385, "proteina": 26, "carbohidratos": 47, "grasas": 10, "fibra": 5, "Tipo_Plato": "Sopa", "Tipo_Proteina": "Pescado", "contenido": "Albacora, yuca, cebolla, caldo de pescado, condimentos"},
    {"nombre": "Fideos verdes con carne", "calorias": 680, "proteina": 32, "carbohidratos": 75, "grasas": 28, "fibra": 4, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Res", "contenido": "Tallarines, salsa de albahaca y queso (pesto criollo), carne asada o apanada"},
    {"nombre": "Fritada ecuatoriana", "calorias": 750, "proteina": 40, "carbohidratos": 60, "grasas": 42, "fibra": 5, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Cerdo", "contenido": "Cerdo cocinado y frito en su grasa, mote, maduro, papa, choclo"},
    {"nombre": "Guatita ecuatoriana", "calorias": 438, "proteina": 28, "carbohidratos": 52, "grasas": 13, "fibra": 2, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Casquería", "contenido": "Mondongo, salsa de maní y papas, arroz, aguacate"},
    {"nombre": "Hornado ecuatoriano", "calorias": 650, "proteina": 45, "carbohidratos": 55, "grasas": 32, "fibra": 6, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Cerdo", "contenido": "Cerdo horneado, cuero crocante, mote, llapingacho, agrio"},
    {"nombre": "Humitas", "calorias": 280, "proteina": 8, "carbohidratos": 35, "grasas": 14, "fibra": 3, "Tipo_Plato": "Aperitivo", "Tipo_Proteina": "Vegetal/Queso", "contenido": "Maíz tierno molido, queso, cebolla, manteca, cocido al vapor en hoja"},
    {"nombre": "Llapingacho", "calorias": 780, "proteina": 28, "carbohidratos": 85, "grasas": 40, "fibra": 8, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Cerdo", "contenido": "Tortillas de papa rellenas de queso, chorizo, huevo frito, salsa de maní, aguacate"},
    {"nombre": "Locro de papa", "calorias": 420, "proteina": 15, "carbohidratos": 55, "grasas": 18, "fibra": 5, "Tipo_Plato": "Sopa", "Tipo_Proteina": "Lácteo", "contenido": "Papas, queso, leche, aguacate, maíz tostado, refrito"},
    {"nombre": "Menestra con pollo", "calorias": 650, "proteina": 40, "carbohidratos": 70, "grasas": 20, "fibra": 12, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Pollo", "contenido": "Pollo asado o frito, menestra de lenteja o frejol, arroz"},
    {"nombre": "Patacones", "calorias": 320, "proteina": 2, "carbohidratos": 45, "grasas": 16, "fibra": 4, "Tipo_Plato": "Guarnición", "Tipo_Proteina": "Vegetal", "contenido": "Plátano verde frito dos veces, sal, aceite"},
    {"nombre": "Seco de chivo", "calorias": 620, "proteina": 38, "carbohidratos": 55, "grasas": 24, "fibra": 3, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Carne", "contenido": "Carne de chivo o borrego, cerveza, naranjilla, arroz amarillo, maduro"},
    {"nombre": "Seco de pollo", "calorias": 580, "proteina": 35, "carbohidratos": 55, "grasas": 22, "fibra": 3, "Tipo_Plato": "Plato Principal", "Tipo_Proteina": "Pollo", "contenido": "Pollo estofado, cerveza, naranjilla, cilantro, arroz amarillo, maduro"},
    {"nombre": "Tigrillo manabita", "calorias": 550, "proteina": 20, "carbohidratos": 60, "grasas": 28, "fibra": 5, "Tipo_Plato": "Desayuno", "Tipo_Proteina": "Cerdo/Huevo", "contenido": "Plátano verde majado, huevo revuelto, queso, chicharrón, refrito de cebolla"},
    {"nombre": "Yaguarlocro", "calorias": 520, "proteina": 28, "carbohidratos": 50, "grasas": 24, "fibra": 4, "Tipo_Plato": "Sopa", "Tipo_Proteina": "Casquería", "contenido": "Locro de papa liviano, sangre de borrego frita, aguacate, cebolla"}
]

def serialize_string(s):
    # Estandarizar strings para búsqueda (minusculas, sin espacios extra)
    return str(s).lower().strip().replace("_", " ")

print(f"Cargando CSV desde: {CSV_PATH}")
df = pd.read_csv(CSV_PATH)
print(f"Registros originales: {len(df)}")

# Mapa de nombres existentes (normalizados) -> índice en df
existing_map = {serialize_string(row['nombre']): i for i, row in df.iterrows()}

updated_count = 0
added_count = 0

df_new_rows = []

for dish in VGG_DISHES:
    key = serialize_string(dish["nombre"])
    
    # Manejar nombres similares que ya existen (ej: "encebollado" vs "encebollado ecuatoriano")
    # Intentamos encontrar coincidencia parcial si exacta falla
    match_idx = existing_map.get(key)
    
    if match_idx is None:
        # Búsqueda difusa simple
        for k, idx in existing_map.items():
            if key in k or k in key:
                match_idx = idx
                break
    
    if match_idx is not None:
        # Actualizar existente
        print(f"Actualizando plato existente: {df.at[match_idx, 'nombre']}")
        df.at[match_idx, 'calorias'] = dish['calorias']
        df.at[match_idx, 'proteina'] = dish['proteina']
        df.at[match_idx, 'carbohidratos'] = dish['carbohidratos']
        df.at[match_idx, 'grasas'] = dish['grasas']
        df.at[match_idx, 'fibra'] = dish['fibra']
        # No sobrescribimos contenido si ya existe y es largo, pero si es corto o nulo si
        if pd.isna(df.at[match_idx, 'contenido']) or len(str(df.at[match_idx, 'contenido'])) < 10:
             df.at[match_idx, 'contenido'] = dish['contenido']
        
        updated_count += 1
    else:
        # Agregar nuevo
        print(f"Agregando nuevo plato: {dish['nombre']}")
        df_new_rows.append(dish)
        added_count += 1

if df_new_rows:
    df_new = pd.DataFrame(df_new_rows)
    df = pd.concat([df, df_new], ignore_index=True)

print(f"Total actualizados: {updated_count}")
print(f"Total agregados: {added_count}")
print(f"Nuevo total de registros: {len(df)}")

# Guardar
df.to_csv(CSV_PATH, index=False)
print("Archivo CSV actualizado exitosamente.")
