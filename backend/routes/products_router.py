from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional, Dict, Any
import json
from pathlib import Path

router = APIRouter(prefix="/api/products", tags=["products"])

# Load products catalog
def load_catalog():
    catalog_path = Path(__file__).parent.parent / "assets" / "products" / "catalog.json"
    with open(catalog_path, "r") as f:
        data = json.load(f)
    return data["products"]

# In-memory cache for products
PRODUCTS = load_catalog()
PRODUCTS_BY_ID = {p["id"]: p for p in PRODUCTS}

@router.get("")
async def get_products(
    type: Optional[str] = Query(None, description="Filter by product type"),
    search: Optional[str] = Query(None, description="Search in name and description"),
    brand: Optional[str] = Query(None, description="Filter by brand"),
    min_price: Optional[float] = Query(None, description="Minimum price"),
    max_price: Optional[float] = Query(None, description="Maximum price"),
    limit: int = Query(100, description="Maximum number of results"),
    offset: int = Query(0, description="Number of results to skip")
) -> Dict[str, Any]:
    """Get all products with optional filters"""
    
    filtered_products = PRODUCTS.copy()
    
    # Apply filters
    if type:
        filtered_products = [p for p in filtered_products if p["type"].lower() == type.lower()]
    
    if brand:
        filtered_products = [p for p in filtered_products if p["brand"].lower() == brand.lower()]
    
    if search:
        search_lower = search.lower()
        filtered_products = [
            p for p in filtered_products 
            if search_lower in p["name"].lower() or search_lower in p.get("description", "").lower()
        ]
    
    if min_price is not None:
        filtered_products = [p for p in filtered_products if p["price"] >= min_price]
    
    if max_price is not None:
        filtered_products = [p for p in filtered_products if p["price"] <= max_price]
    
    # Apply pagination
    total_count = len(filtered_products)
    filtered_products = filtered_products[offset:offset + limit]
    
    return {
        "products": filtered_products,
        "total": total_count,
        "limit": limit,
        "offset": offset
    }

@router.get("/{product_id}")
async def get_product_by_id(product_id: str) -> Dict[str, Any]:
    """Get a specific product by ID"""
    
    product = PRODUCTS_BY_ID.get(product_id)
    if not product:
        raise HTTPException(status_code=404, detail=f"Product with ID '{product_id}' not found")
    
    return product

@router.get("/types/list")
async def get_product_types() -> List[str]:
    """Get all available product types"""
    types = list(set(p["type"] for p in PRODUCTS))
    return sorted(types)

@router.get("/brands/list")
async def get_brands() -> List[str]:
    """Get all available brands"""
    brands = list(set(p["brand"] for p in PRODUCTS))
    return sorted(brands)
