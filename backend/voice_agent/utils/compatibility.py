from typing import List, Dict, Any, Set

def check_compatibility(parts: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Check compatibility between PC parts.
    Returns dict with 'errors', 'warnings', and 'valid' status.
    """
    errors = []
    warnings = []
    
    # Group parts by type
    parts_by_type = {}
    for part in parts:
        part_type = part["type"]
        if part_type not in parts_by_type:
            parts_by_type[part_type] = []
        parts_by_type[part_type].append(part)
    
    # Check CPU and Motherboard socket compatibility
    if "CPU" in parts_by_type and "Motherboard" in parts_by_type:
        for cpu in parts_by_type["CPU"]:
            for mb in parts_by_type["Motherboard"]:
                cpu_socket = cpu["attrs"]["cpuSocket"]
                mb_socket = mb["attrs"]["cpuSocket"]
                if cpu_socket != mb_socket:
                    errors.append({
                        "type": "socket_mismatch",
                        "message": f"CPU {cpu['name']} ({cpu_socket}) is not compatible with motherboard {mb['name']} ({mb_socket})",
                        "parts": [cpu["id"], mb["id"]],
                        "fix": f"Choose a motherboard with {cpu_socket} socket or a CPU with {mb_socket} socket"
                    })
    
    # Check RAM and Motherboard compatibility
    if "RAM" in parts_by_type and "Motherboard" in parts_by_type:
        for ram in parts_by_type["RAM"]:
            for mb in parts_by_type["Motherboard"]:
                ram_type = ram["attrs"]["ramType"]
                mb_ram_type = mb["attrs"]["ramType"]
                if ram_type != mb_ram_type:
                    errors.append({
                        "type": "ram_type_mismatch",
                        "message": f"RAM {ram['name']} ({ram_type}) is not compatible with motherboard {mb['name']} ({mb_ram_type})",
                        "parts": [ram["id"], mb["id"]],
                        "fix": f"Choose {mb_ram_type} RAM or a motherboard that supports {ram_type}"
                    })
                
                # Check RAM capacity
                ram_modules = ram["attrs"]["modules"]
                mb_slots = mb["attrs"]["ramSlots"]
                if ram_modules > mb_slots:
                    errors.append({
                        "type": "ram_slots_exceeded",
                        "message": f"RAM kit has {ram_modules} modules but motherboard only has {mb_slots} slots",
                        "parts": [ram["id"], mb["id"]],
                        "fix": f"Choose RAM with {mb_slots} or fewer modules"
                    })
    
    # Check motherboard form factor and case compatibility
    if "Motherboard" in parts_by_type and "Case" in parts_by_type:
        for mb in parts_by_type["Motherboard"]:
            for case in parts_by_type["Case"]:
                mb_form = mb["attrs"]["formFactor"]
                supported_forms = case["attrs"]["formFactorSupport"]
                if mb_form not in supported_forms:
                    errors.append({
                        "type": "form_factor_mismatch",
                        "message": f"Motherboard {mb['name']} ({mb_form}) doesn't fit in case {case['name']}",
                        "parts": [mb["id"], case["id"]],
                        "fix": f"Choose a case that supports {mb_form} or a smaller motherboard"
                    })
    
    # Check GPU clearance in case
    if "GPU" in parts_by_type and "Case" in parts_by_type:
        for gpu in parts_by_type["GPU"]:
            for case in parts_by_type["Case"]:
                gpu_length = gpu["attrs"]["lengthMm"]
                max_gpu_length = case["attrs"]["gpuMaxLengthMm"]
                if gpu_length > max_gpu_length:
                    errors.append({
                        "type": "gpu_clearance",
                        "message": f"GPU {gpu['name']} ({gpu_length}mm) is too long for case {case['name']} (max {max_gpu_length}mm)",
                        "parts": [gpu["id"], case["id"]],
                        "fix": f"Choose a GPU shorter than {max_gpu_length}mm or a larger case"
                    })
    
    # Check CPU cooler height
    if "Cooler" in parts_by_type and "Case" in parts_by_type:
        for cooler in parts_by_type["Cooler"]:
            if cooler["attrs"]["coolerType"] == "Air":
                for case in parts_by_type["Case"]:
                    cooler_height = cooler["attrs"]["height"]
                    max_height = case["attrs"]["cpuCoolerMaxHeightMm"]
                    if cooler_height > max_height:
                        errors.append({
                            "type": "cooler_clearance",
                            "message": f"Cooler {cooler['name']} ({cooler_height}mm) is too tall for case {case['name']} (max {max_height}mm)",
                            "parts": [cooler["id"], case["id"]],
                            "fix": f"Choose a cooler shorter than {max_height}mm or a larger case"
                        })
    
    # Check PSU wattage
    if "PSU" in parts_by_type:
        total_tdp = 0
        power_components = []
        
        # Calculate total power draw
        if "CPU" in parts_by_type:
            for cpu in parts_by_type["CPU"]:
                tdp = cpu["attrs"]["tdpW"]
                total_tdp += tdp
                power_components.append(f"{cpu['name']}: {tdp}W")
        
        if "GPU" in parts_by_type:
            for gpu in parts_by_type["GPU"]:
                tdp = gpu["attrs"]["tdpW"]
                total_tdp += tdp
                power_components.append(f"{gpu['name']}: {tdp}W")
        
        # Add buffer for other components (motherboard, RAM, storage, fans)
        total_tdp += 100  # Conservative estimate
        
        # Recommended PSU wattage (1.5x headroom)
        recommended_wattage = int(total_tdp * 1.5)
        
        for psu in parts_by_type["PSU"]:
            psu_wattage = psu["attrs"]["wattage"]
            if psu_wattage < recommended_wattage:
                warnings.append({
                    "type": "psu_capacity",
                    "message": f"PSU {psu['name']} ({psu_wattage}W) may be insufficient. System draw ~{total_tdp}W, recommended {recommended_wattage}W",
                    "parts": [psu["id"]],
                    "components": power_components,
                    "fix": f"Consider a PSU with at least {recommended_wattage}W for stability"
                })
    
    # Check PCIe power connectors for GPU
    if "GPU" in parts_by_type and "PSU" in parts_by_type:
        for gpu in parts_by_type["GPU"]:
            gpu_connectors = gpu["attrs"].get("pcieConnectors", [])
            for psu in parts_by_type["PSU"]:
                psu_connectors = psu["attrs"].get("pcieConnectors", [])
                
                # Check if PSU has required connectors
                required_connectors = {}
                for conn in gpu_connectors:
                    required_connectors[conn] = required_connectors.get(conn, 0) + 1
                
                available_connectors = {}
                for conn in psu_connectors:
                    # Normalize connector names (6+2 pin can work as 8-pin)
                    if conn == "6+2 pin":
                        available_connectors["8-pin"] = available_connectors.get("8-pin", 0) + 1
                    else:
                        available_connectors[conn] = available_connectors.get(conn, 0) + 1
                
                for conn_type, count in required_connectors.items():
                    if available_connectors.get(conn_type, 0) < count:
                        errors.append({
                            "type": "pcie_power_connectors",
                            "message": f"GPU {gpu['name']} needs {count}x {conn_type} but PSU {psu['name']} doesn't have enough",
                            "parts": [gpu["id"], psu["id"]],
                            "fix": f"Choose a PSU with more PCIe power connectors"
                        })
    
    # Check storage compatibility
    if "Storage" in parts_by_type and "Motherboard" in parts_by_type:
        nvme_count = 0
        sata_count = 0
        
        for storage in parts_by_type["Storage"]:
            if storage["attrs"]["storageType"] == "NVMe":
                nvme_count += 1
            elif storage["attrs"]["storageType"] == "SATA":
                sata_count += 1
        
        for mb in parts_by_type["Motherboard"]:
            m2_slots = mb["attrs"]["m2Slots"]
            sata_ports = mb["attrs"]["sataPorts"]
            
            if nvme_count > m2_slots:
                errors.append({
                    "type": "m2_slots_exceeded",
                    "message": f"Selected {nvme_count} NVMe drives but motherboard only has {m2_slots} M.2 slots",
                    "parts": [mb["id"]],
                    "fix": f"Reduce NVMe drives to {m2_slots} or choose a motherboard with more M.2 slots"
                })
            
            if sata_count > sata_ports:
                errors.append({
                    "type": "sata_ports_exceeded",
                    "message": f"Selected {sata_count} SATA drives but motherboard only has {sata_ports} SATA ports",
                    "parts": [mb["id"]],
                    "fix": f"Reduce SATA drives to {sata_ports} or choose a motherboard with more SATA ports"
                })
    
    # Check CPU cooler socket compatibility
    if "Cooler" in parts_by_type and "CPU" in parts_by_type:
        for cooler in parts_by_type["Cooler"]:
            supported_sockets = set(cooler["attrs"]["socketSupport"])
            for cpu in parts_by_type["CPU"]:
                cpu_socket = cpu["attrs"]["cpuSocket"]
                if cpu_socket not in supported_sockets:
                    errors.append({
                        "type": "cooler_socket_incompatible",
                        "message": f"Cooler {cooler['name']} doesn't support {cpu_socket} socket for {cpu['name']}",
                        "parts": [cooler["id"], cpu["id"]],
                        "fix": f"Choose a cooler that supports {cpu_socket} socket"
                    })
    
    # Final validation
    valid = len(errors) == 0
    
    return {
        "errors": errors,
        "warnings": warnings,
        "valid": valid,
        "summary": {
            "total_errors": len(errors),
            "total_warnings": len(warnings)
        }
    }
