from typing import List, Dict, Any
import random

def recommend_build(products: List[Dict[str, Any]], budget: float, use_case: str) -> Dict[str, Any]:
    """
    Recommend a PC build based on budget and use case.
    
    Args:
        products: List of all available products
        budget: Maximum budget for the build
        use_case: One of 'gaming', 'workstation', or 'general'
    
    Returns:
        Dict containing recommended parts and total price
    """
    
    # Define budget allocation percentages for different use cases
    allocations = {
        "gaming": {
            "CPU": 0.20,
            "GPU": 0.35,
            "Motherboard": 0.12,
            "RAM": 0.08,
            "Storage": 0.08,
            "PSU": 0.08,
            "Case": 0.06,
            "Cooler": 0.03
        },
        "workstation": {
            "CPU": 0.30,
            "GPU": 0.20,
            "Motherboard": 0.15,
            "RAM": 0.15,
            "Storage": 0.10,
            "PSU": 0.05,
            "Case": 0.03,
            "Cooler": 0.02
        },
        "general": {
            "CPU": 0.25,
            "GPU": 0.15,
            "Motherboard": 0.15,
            "RAM": 0.10,
            "Storage": 0.15,
            "PSU": 0.10,
            "Case": 0.07,
            "Cooler": 0.03
        }
    }
    
    if use_case not in allocations:
        use_case = "general"
    
    allocation = allocations[use_case]
    
    # Group products by type
    products_by_type = {}
    for product in products:
        product_type = product["type"]
        if product_type not in products_by_type:
            products_by_type[product_type] = []
        products_by_type[product_type].append(product)
    
    # Sort products by price within each type
    for product_type in products_by_type:
        products_by_type[product_type].sort(key=lambda x: x["price"])
    
    selected_parts = {}
    total_price = 0
    
    # Helper function to find best product within budget
    def find_best_product(product_type: str, max_price: float, constraints: Dict[str, Any] = None):
        if product_type not in products_by_type:
            return None
        
        candidates = []
        for product in products_by_type[product_type]:
            if product["price"] <= max_price:
                # Apply constraints if any
                if constraints:
                    valid = True
                    for key, value in constraints.items():
                        if key in product["attrs"] and product["attrs"][key] != value:
                            valid = False
                            break
                    if not valid:
                        continue
                candidates.append(product)
        
        # Return the most expensive option within budget (usually better performance)
        return candidates[-1] if candidates else None
    
    # Step 1: Select CPU first (determines platform)
    cpu_budget = budget * allocation["CPU"]
    cpu = find_best_product("CPU", cpu_budget)
    
    if not cpu:
        # If no CPU within budget, find cheapest
        cpu = min(products_by_type["CPU"], key=lambda x: x["price"])
    
    selected_parts["CPU"] = cpu
    total_price += cpu["price"]
    cpu_socket = cpu["attrs"]["cpuSocket"]
    
    # Step 2: Select compatible motherboard
    mb_budget = budget * allocation["Motherboard"]
    mb = find_best_product("Motherboard", mb_budget, {"cpuSocket": cpu_socket})
    
    if not mb:
        # Find any compatible motherboard
        for product in products_by_type["Motherboard"]:
            if product["attrs"]["cpuSocket"] == cpu_socket:
                mb = product
                break
    
    if mb:
        selected_parts["Motherboard"] = mb
        total_price += mb["price"]
        ram_type = mb["attrs"]["ramType"]
        form_factor = mb["attrs"]["formFactor"]
    else:
        return {"error": "No compatible motherboard found"}
    
    # Step 3: Select compatible RAM
    ram_budget = budget * allocation["RAM"]
    
    # For workstation, prefer 32GB; for gaming/general, 16GB is fine
    preferred_capacity = 32 if use_case == "workstation" else 16
    
    ram = find_best_product("RAM", ram_budget, {"ramType": ram_type})
    if not ram:
        # Find cheapest compatible RAM
        for product in products_by_type["RAM"]:
            if product["attrs"]["ramType"] == ram_type:
                ram = product
                break
    
    if ram:
        selected_parts["RAM"] = ram
        total_price += ram["price"]
    
    # Step 4: Select GPU (skip for very low budgets)
    if budget > 600:  # Only include GPU for reasonable budgets
        gpu_budget = budget * allocation["GPU"]
        gpu = find_best_product("GPU", gpu_budget)
        
        if gpu:
            selected_parts["GPU"] = gpu
            total_price += gpu["price"]
    
    # Step 5: Select storage
    storage_budget = budget * allocation["Storage"]
    
    # Prefer NVMe for all builds
    storage = find_best_product("Storage", storage_budget, {"storageType": "NVMe"})
    if not storage:
        storage = find_best_product("Storage", storage_budget)
    
    if storage:
        selected_parts["Storage"] = storage
        total_price += storage["price"]
    
    # Step 6: Calculate power requirements and select PSU
    total_tdp = 0
    if "CPU" in selected_parts:
        total_tdp += selected_parts["CPU"]["attrs"]["tdpW"]
    if "GPU" in selected_parts:
        total_tdp += selected_parts["GPU"]["attrs"]["tdpW"]
    
    # Add overhead for other components
    total_tdp += 100
    recommended_wattage = int(total_tdp * 1.5)
    
    psu_budget = budget * allocation["PSU"]
    
    # Find PSU with enough wattage
    suitable_psus = []
    for psu in products_by_type.get("PSU", []):
        if psu["attrs"]["wattage"] >= recommended_wattage and psu["price"] <= psu_budget:
            suitable_psus.append(psu)
    
    if suitable_psus:
        # Choose best efficiency within budget
        psu = max(suitable_psus, key=lambda x: x["price"])
        selected_parts["PSU"] = psu
        total_price += psu["price"]
    else:
        # Find cheapest PSU with enough wattage
        for psu in sorted(products_by_type.get("PSU", []), key=lambda x: x["price"]):
            if psu["attrs"]["wattage"] >= recommended_wattage:
                selected_parts["PSU"] = psu
                total_price += psu["price"]
                break
    
    # Step 7: Select case compatible with motherboard
    case_budget = budget * allocation["Case"]
    
    suitable_cases = []
    for case in products_by_type.get("Case", []):
        if form_factor in case["attrs"]["formFactorSupport"] and case["price"] <= case_budget:
            suitable_cases.append(case)
    
    if suitable_cases:
        case = suitable_cases[-1]  # Best within budget
        selected_parts["Case"] = case
        total_price += case["price"]
    else:
        # Find cheapest compatible case
        for case in sorted(products_by_type.get("Case", []), key=lambda x: x["price"]):
            if form_factor in case["attrs"]["formFactorSupport"]:
                selected_parts["Case"] = case
                total_price += case["price"]
                break
    
    # Step 8: Select CPU cooler
    cooler_budget = budget * allocation["Cooler"]
    
    # Check if CPU comes with stock cooler (simplified - assume CPUs with lower TDP have coolers)
    if cpu["attrs"]["tdpW"] > 65 or use_case == "workstation":
        suitable_coolers = []
        for cooler in products_by_type.get("Cooler", []):
            if (cpu_socket in cooler["attrs"]["socketSupport"] and 
                cooler["attrs"]["tdpRating"] >= cpu["attrs"]["tdpW"] and
                cooler["price"] <= cooler_budget):
                suitable_coolers.append(cooler)
        
        if suitable_coolers:
            cooler = suitable_coolers[-1]
            selected_parts["Cooler"] = cooler
            total_price += cooler["price"]
    
    # Build summary
    part_ids = [part["id"] for part in selected_parts.values()]
    
    return {
        "build": selected_parts,
        "part_ids": part_ids,
        "total_price": round(total_price, 2),
        "budget": budget,
        "use_case": use_case,
        "within_budget": total_price <= budget,
        "summary": {
            "cpu": selected_parts.get("CPU", {}).get("name", "None"),
            "gpu": selected_parts.get("GPU", {}).get("name", "None"),
            "ram": f"{selected_parts.get('RAM', {}).get('attrs', {}).get('capacityGB', 0)}GB {selected_parts.get('RAM', {}).get('attrs', {}).get('ramType', '')}",
            "storage": f"{selected_parts.get('Storage', {}).get('attrs', {}).get('capacityGB', 0)}GB {selected_parts.get('Storage', {}).get('attrs', {}).get('storageType', '')}"
        }
    }
