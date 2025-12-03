# -*- coding: utf-8 -*-
import argparse, glob, os
from src.common.paths import VGG_MODEL, IMAGES_DIR
from src.vgg.vgg_classifier import VGGClassifier

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default=str(VGG_MODEL), help="ruta a pesos .h5")
    ap.add_argument("--image", help="ruta a una imagen (por defecto data/images/test1.jpg)")
    ap.add_argument("--folder", help="carpeta de imágenes (por defecto data/images)")
    ap.add_argument("--topk", type=int, default=3)
    args = ap.parse_args()

    clf = VGGClassifier(args.model)

    if args.folder:
        exts = ("*.jpg","*.jpeg","*.png","*.webp","*.bmp")
        files = []
        for e in exts: files += glob.glob(os.path.join(args.folder, e))
        if not files:
            print("No hay imágenes en la carpeta."); return
        for f in sorted(files):
            res = clf.topk(f, k=args.topk)
            print(f"\n{f}")
            for n,p in res: print(f"  {n:28s} {p:.4f}")
        return

    img = args.image or str(IMAGES_DIR / "test1.jpg")
    res = clf.topk(img, k=args.topk)
    print(f"\n{img}")
    for n,p in res: print(f"  {n:28s} {p:.4f}")

if __name__ == "__main__":
    main()
