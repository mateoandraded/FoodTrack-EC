# Data/scripts/04_extract_macros_fatsecret.py

import requests
from bs4 import BeautifulSoup
import pandas as pd
from pathlib import Path



def extract_macro_value(soup, macro_name):
    """Busca el valor de un nutriente específico (proteína, grasa, etc.)"""
    tag = soup.find("div", string=lambda t: t and macro_name.lower() in t.lower())
    if tag:
        # buscar el siguiente div con alguna de las dos clases posibles
        next_div = tag.find_next("div", class_=lambda c: c and (
            "nutrient right tRight" in c or "nutrient black right tRight" in c
        ))
        if next_div:
            return next_div.get_text(strip=True)
    return None


def get_macros_from_fatsecret(food_name):
    """Extrae macros (kcal, proteína, grasa, carbohidratos, fibra)"""
    url = f"https://www.fatsecret.cl/calorías-nutrición/genérico/{food_name.replace(' ', '-')}"
    headers = {"User-Agent": "Mozilla/5.0"}
    print(f"Extrayendo: {food_name}")

    res = requests.get(url, headers=headers)
    if res.status_code != 200:
        print(f"Error {res.status_code} al acceder a {url}")
        return None
    
    soup = BeautifulSoup(res.text, "html.parser")
    nutrition_block = soup.find("div", class_="nutrition_facts")
    if not nutrition_block:
        print("No se encontró el bloque de nutrición.")
        return None

    data = {
        "food": food_name,
        "url": url,
        "energía_kcal": extract_macro_value(nutrition_block, "Energía"),
        "proteína_g": extract_macro_value(nutrition_block, "Proteína"),
        "grasa_g": extract_macro_value(nutrition_block, "Grasa"),
        "carbohidratos_g": extract_macro_value(nutrition_block, "Carbohidratos"),
        "fibra_g": extract_macro_value(nutrition_block, "Fibra"),
    }

    print(f"{food_name}: {data}")
    return data


if __name__ == "__main__":
    

    foods = ["encebollado"]
    all_data = []

    for food in foods:
        info = get_macros_from_fatsecret(food)
        if info:
            all_data.append(info)

    if all_data:
        df = pd.DataFrame(all_data)
        output_path = "Data/data/raw/fatsecret_macros.csv"
        df.to_csv(output_path, index=False, encoding="utf-8")
        print(f"\nCSV guardado en: {output_path}")
        print(df)
    else:
        print("No se extrajeron datos.")
