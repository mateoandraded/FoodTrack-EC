# Data/scripts/05_enrich_ecuadorian_foods.py

import pandas as pd
import time
from pathlib import Path
from bs4 import BeautifulSoup
import requests


def extract_macro_value(soup, macro_name):
    """Busca el valor de un nutriente específico (proteína, grasa, etc.)"""
    tag = soup.find("div", string=lambda t: t and macro_name.lower() in t.lower())
    if tag:
        next_div = tag.find_next("div", class_=lambda c: c and (
            "nutrient right tRight" in c or "nutrient black right tRight" in c
        or "nutrient left tRight" in c))
        if next_div:
            return next_div.get_text(strip=True)
    return None


def get_macros_from_fatsecret(food_name):
    """Extrae macros (proteína, grasa, carbohidratos, fibra) desde la página genérica"""
    url = f"https://www.fatsecret.es/calorías-nutrición/genérico/{food_name.replace(' ', '-')}"
    headers = {"User-Agent": "Mozilla/5.0"}

    try:
        res = requests.get(url, headers=headers, timeout=10)
        if res.status_code != 200:
            return None

        soup = BeautifulSoup(res.text, "html.parser")
        nutrition_block = soup.find("div", class_="nutrition_facts")
        if not nutrition_block:
            return None

        data = {
            "proteina": extract_macro_value(nutrition_block, "Proteína"),
            "grasas": extract_macro_value(nutrition_block, "Grasa"),
            "carbos": extract_macro_value(nutrition_block, "Carbohidratos"),
            "fibra": extract_macro_value(nutrition_block, "Fibra"),
        }

        if not any(data.values()):
            return None

        return data

    except Exception:
        return None


def get_macros_from_search(food_name):
    """Busca en el buscador de FatSecret y entra al primer resultado reconstruyendo el link genérico."""
    base_url = "https://www.fatsecret.es/calorías-nutrición/"
    search_url = f"{base_url}search?q={food_name.replace(' ', '+')}"
    headers = {"User-Agent": "Mozilla/5.0"}

    try:
        res = requests.get(search_url, headers=headers, timeout=10)
        if res.status_code != 200:
            return None

        soup = BeautifulSoup(res.text, "html.parser")
        first_result = soup.find("table", class_="generic searchResult")

        if not first_result:
            return None

        first_row = first_result.find("tr")
        if not first_row:
            return None

        text = first_row.get_text(" ", strip=True)
        data = {"proteina": "", "grasas": "", "carbos": "", "fibra": ""}

        if "Prot:" in text:
            data["proteina"] = text.split("Prot:")[1].split("g")[0].strip() + " g"
        if "Grasa:" in text:
            data["grasas"] = text.split("Grasa:")[1].split("g")[0].strip() + " g"
        if "Carbh:" in text:
            data["carbos"] = text.split("Carbh:")[1].split("g")[0].strip() + " g"

        first_link_tag = first_row.find("a", href=True)
        if not first_link_tag:
            return data

        food_real_name = first_link_tag.get_text(strip=True)
        generic_link = f"https://www.fatsecret.es/calorías-nutrición/genérico/{food_real_name.replace(' ', '-')}"

        time.sleep(1)
        page = requests.get(generic_link, headers=headers, timeout=10)
        if page.status_code != 200:
            return data

        psoup = BeautifulSoup(page.text, "html.parser")

        nutrition_block = psoup.find("div", class_="nutrition_facts")
        if nutrition_block:
            fibra_value = extract_macro_value(nutrition_block, "Fibra")
            if fibra_value:
                data["fibra"] = fibra_value

        return data

    except Exception:
        return None


def enrich_csv_with_fatsecret(csv_path):
    """Lee el CSV, completa los macros faltantes y guarda el resultado"""
    df = pd.read_csv(csv_path)
    enriched_rows = []

    for _, row in df.iterrows():
        food_name = row['nombre']

        if pd.isna(row['proteina']) or pd.isna(row['carbos']) or pd.isna(row['grasas']):
            macros = get_macros_from_fatsecret(food_name)
            if not macros:
                macros = get_macros_from_search(food_name)

            time.sleep(2)

            if macros:
                for key, value in macros.items():
                    if key in row and (pd.isna(row[key]) or row[key] == ''):
                        row[key] = value
                print(f"{food_name}: {macros}")

        enriched_rows.append(row)

    enriched_df = pd.DataFrame(enriched_rows)
    output_path = Path("Data/data/processed/ecuadorian_foods.csv")
    Path(output_path.parent).mkdir(parents=True, exist_ok=True)
    enriched_df.to_csv(output_path, index=False, encoding="utf-8-sig")
    print(f"CSV enriquecido guardado en: {output_path}")


if __name__ == "__main__":
    enrich_csv_with_fatsecret("Data/data/processed/ecuadorian_foods.csv")
