# Product Images

This directory contains product images organized by type.

## Directory Structure

```
images/
├── cpu/          - CPU processor images
├── gpu/          - Graphics card images
├── motherboard/  - Motherboard images
├── ram/          - RAM module images
├── storage/      - Storage device images (SSD, HDD, NVMe)
├── psu/          - Power supply unit images
├── case/         - PC case images
└── cooler/       - CPU cooler images
```

## Image Guidelines

- **Format**: PNG or JPG
- **Recommended Size**: 800x800px (square) or similar aspect ratio
- **File Names**: Match the names in `backend/assets/products/catalog.json`
- **Background**: White or transparent preferred

## Example Product Image Paths

Based on your catalog, here are the expected image paths:

### CPUs
- `/images/cpu/ryzen5-7600.png`
- `/images/cpu/ryzen7-7700x.png`
- `/images/cpu/i5-13600k.png`
- `/images/cpu/i7-13700k.png`
- `/images/cpu/i9-13900k.png`

### GPUs
- `/images/gpu/rtx4060.png`
- `/images/gpu/rtx4070.png`
- `/images/gpu/rx7600.png`
- `/images/gpu/rx7700xt.png`
- `/images/gpu/rtx4090.png`

### Motherboards
- `/images/motherboard/b650-gaming.png`
- `/images/motherboard/x670e-hero.png`
- `/images/motherboard/z790-gaming.png`
- `/images/motherboard/b760m-plus.png`

### RAM
- `/images/ram/vengeance-32gb.png`
- `/images/ram/trident-32gb.png`
- `/images/ram/fury-32gb.png`
- `/images/ram/ripjaws-64gb.png`

### Storage
- `/images/storage/sn850x-1tb.png`
- `/images/storage/970evoplus-1tb.png`
- `/images/storage/p5plus-2tb.png`
- `/images/storage/kc3000-2tb.png`

### PSUs
- `/images/psu/rm850x.png`
- `/images/psu/superflowerp850.png`
- `/images/psu/rm1000x.png`
- `/images/psu/prime1000.png`

### Cases
- `/images/case/h510-elite.png`
- `/images/case/4000d-airflow.png`
- `/images/case/meshify2.png`
- `/images/case/lian-li-011.png`

### Coolers
- `/images/cooler/nh-d15.png`
- `/images/cooler/ak620.png`
- `/images/cooler/h150i-elite.png`
- `/images/cooler/arctic-freezer.png`

## Fallback

If a product image is not found, the application will use `/placeholder.png` as a fallback image.

