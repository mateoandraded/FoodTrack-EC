import requests
from bs4 import BeautifulSoup
import time

def download_fatsecret_page(food_name):
    """Descargar HTML de una página concreta de FatSecret"""
    
    base_url = f"https://www.fatsecret.cl/calorías-nutrición/genérico/{food_name.replace(' ', '-')}"
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
    
    try:
        print(f"Descargando: {food_name}")
        
        response = requests.get(base_url, headers=headers, timeout=10)
        print(f"   Status Code: {response.status_code}")
        print(f"   URL: {response.url}")
        
        filename = f"Data/data/raw/fatsecret_page_{food_name.replace(' ', '_')}.html"
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(response.text)
        print(f" HTML guardado en: {filename}")
        
        soup = BeautifulSoup(response.content, 'html.parser')
        title = soup.find('title').text if soup.find('title') else "Sin título"
        print(f" Título de la página: {title}\n")
        
        return response.text
    
    except Exception as e:
        print(f"Error al descargar {food_name}: {e}\n")
        return None


if __name__ == "__main__":
    foods = ['encebollado', 'hornado', 'seco-de-pollo']
    
    print("=" * 60)
    print("DESCARGANDO PÁGINAS CONCRETAS DE FATSECRET")
    print("=" * 60)
    print()
    
    for food in foods:
        download_fatsecret_page(food)
        time.sleep(2)
    
    print("=" * 60)
    print("DESCARGA COMPLETA")
    print("=" * 60)
    print("\nAhora puedes abrir los archivos HTML en data/raw/ para analizarlos.")
