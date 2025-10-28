"""
Hardware Store Voice Agent with navigation and product selection capabilities
"""
import logging
import json
import httpx
from typing import Optional, Dict, Any, List
from livekit.agents import Agent, AgentSession, RunContext
from livekit.agents.llm import function_tool
from livekit.plugins import openai
from voice_agent.utils.load_prompt import load_prompt
from dataclasses import dataclass, field
import os
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("hardware-store-agent")

@dataclass
class HardwareUserData:
    """User data for hardware store agent sessions"""
    session: AgentSession = None
    room: Any = None  # Store room reference
    current_page: str = "home"
    current_product_id: Optional[str] = None
    current_build: Dict[str, str] = field(default_factory=dict)
    cart_items: List[Dict[str, Any]] = field(default_factory=list)
    first_run: bool = True

class HardwareStoreAgent(Agent):
    """
    Voice agent for TechHaven PC Store with product navigation and PC building assistance
    """
    
    # API configuration
    API_BASE_URL = os.getenv("API_BASE_URL")
    
    def __init__(self) -> None:
        instructions = load_prompt("voice_agent_prompt.txt")
        
        # Enhance instructions with navigation capabilities
        enhanced_instructions = f"""
        {instructions}
        
        ## Navigation and Product Selection
        
        You have the ability to:
        1. Navigate between pages (home, products, cart, product details)
        2. Search and filter products based on user queries
        3. Open specific products when requested
        4. Help users build compatible PC configurations
        5. Add products to cart and manage shopping
        
        ### Navigation Commands:
        - "Go to home/products/cart" - Navigate to specific pages
        - "Show me products" - Navigate to products directory
        - "Find [component type]" - Search for specific components
        - "Filter by [brand/price]" - Apply filters to product search
        - "Open product [name/id]" - Open a specific product detail page
        - "Tell me more about this product" - Get details about current product
        
        ### Product Interaction:
        - When a user asks about a product type, search for it
        - If multiple products match, list the top options and ask which one they want
        - When showing a product, navigate to its detail page automatically
        - Provide clear information about specs and compatibility
        
        ### PC Building:
        - Help users build compatible systems
        - Check compatibility between components
        - Recommend builds based on budget and use case
        - Warn about incompatible parts
        
        ### Product Types:
        - CPU, GPU, Motherboard, RAM, Storage, PSU, Case, Cooler
        
        Always:
        - Confirm navigation actions with the user
        - Provide context about where you're navigating
        - Help users understand what they can do on each page
        - Be proactive in suggesting compatible components
        - Check compatibility before adding items to build
        """
        
        super().__init__(
            instructions=enhanced_instructions
        )
        
        # Fast LLM for quick acknowledgments
        self.fast_llm = openai.LLM(model="gpt-4o-mini")
    
    async def on_enter(self):
        """Called when agent enters the session"""
        if hasattr(self, 'session') and self.session.userdata and self.session.userdata.first_run:
            self.session.say("Welcome to TechHaven! I'm your PC building assistant. I can help you find components, check compatibility, and build the perfect PC. How can I help you today?")
            self.session.userdata.first_run = False
    
    async def _fetch_products_from_api(
        self, 
        product_type: Optional[str] = None,
        search_query: Optional[str] = None,
        brand: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None
    ) -> List[Dict[str, Any]]:
        """Fetch products from the API with optional filters"""
        try:
            params = {}
            if product_type:
                params["type"] = product_type
            if search_query:
                params["search"] = search_query
            if brand:
                params["brand"] = brand
            if min_price:
                params["min_price"] = min_price
            if max_price:
                params["max_price"] = max_price
            
            logger.info(f"Fetching products from API with params: {params}")
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.API_BASE_URL}/api/products",
                    params=params,
                    timeout=5.0
                )
                
                if response.status_code == 200:
                    data = response.json()
                    products = data.get("products", [])
                    logger.info(f"Found {len(products)} products")
                    return products
                else:
                    logger.error(f"API error fetching products: {response.status_code}")
                    return []
                    
        except Exception as e:
            logger.error(f"Error fetching products: {e}")
            return []
    
    async def _get_product_by_id(self, product_id: str) -> Optional[Dict[str, Any]]:
        """Fetch a specific product by ID from the API"""
        try:
            async with httpx.AsyncClient() as client:
                logger.info(f"Fetching product {product_id} from API")
                response = await client.get(
                    f"{self.API_BASE_URL}/api/products/{product_id}",
                    timeout=5.0
                )
                
                if response.status_code == 200:
                    product = response.json()
                    logger.info(f"Found product: {product.get('name')}")
                    return product
                else:
                    logger.error(f"Product {product_id} not found: {response.status_code}")
                    return None
                    
        except Exception as e:
            logger.error(f"Error fetching product {product_id}: {e}")
            return None
    
    async def _check_compatibility_api(self, part_ids: List[str]) -> Dict[str, Any]:
        """Check compatibility between selected parts"""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.API_BASE_URL}/api/products/compatibility/check",
                    json=part_ids,
                    timeout=5.0
                )
                
                if response.status_code == 200:
                    return response.json()
                else:
                    logger.error(f"API error checking compatibility: {response.status_code}")
                    return {"errors": [], "warnings": [], "valid": True}
                    
        except Exception as e:
            logger.error(f"Error checking compatibility: {e}")
            return {"errors": [], "warnings": [], "valid": True}
    
    async def _recommend_build_api(self, budget: float, use_case: str) -> Dict[str, Any]:
        """Get build recommendation from API"""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.API_BASE_URL}/api/products/build/recommend",
                    params={
                        "budget": budget,
                        "use_case": use_case
                    },
                    timeout=10.0
                )
                
                if response.status_code == 200:
                    return response.json()
                else:
                    logger.error(f"API error recommending build: {response.status_code}")
                    return None
                    
        except Exception as e:
            logger.error(f"Error recommending build: {e}")
            return None
    
    async def _send_rpc_to_frontend(self, context: RunContext[HardwareUserData], method: str, data: Dict[str, Any]) -> str:
        """Send RPC call to frontend"""
        try:
            logger.info(f"Attempting to send RPC '{method}' with data: {data}")
            
            if not context or not context.userdata:
                logger.error("Context or userdata not available")
                return "Error: Context not available"
            
            # Get room from userdata
            room = context.userdata.room
            if not room:
                logger.error("Room not available in userdata")
                return "Error: Room not available"
                
            logger.info(f"Room found: {room}, participants: {len(room.remote_participants)}")
            
            remote_participants = list(room.remote_participants.values())
            if not remote_participants:
                logger.error("No remote participants found")
                return "Error: No frontend client connected"
                
            client = remote_participants[0]
            logger.info(f"Sending RPC to client: {client.identity}")
            
            result = await room.local_participant.perform_rpc(
                destination_identity=client.identity,
                method=method,
                payload=json.dumps(data)
            )
            
            logger.info(f"Successfully sent RPC '{method}' to frontend. Response: {result}")
            return f"Successfully sent {method} command to frontend"
            
        except Exception as e:
            logger.error(f"Failed to send RPC '{method}': {e}")
            return f"Error sending command to frontend: {str(e)}"
    
    @function_tool
    async def agent_navigate_to_page(
        self, 
        context: RunContext[HardwareUserData],
        page: str,
        product_id: Optional[str] = None
    ) -> str:
        """
        Navigate to a specific page in the hardware store application.
        
        Args:
            page: Page to navigate to (home, products, cart, product_detail)
            product_id: Optional product ID for product detail pages
        """
        valid_pages = ["home", "products", "cart", "product_detail"]
        
        if page not in valid_pages:
            return f"Page '{page}' not found. Available pages: {', '.join(valid_pages)}"
        
        # Build navigation URL based on page
        if page == "home":
            url = "/"
        elif page == "products":
            url = "/products"
        elif page == "cart":
            url = "/cart"
        elif page == "product_detail" and product_id:
            url = f"/product/{product_id}"
        else:
            return "Product ID is required to navigate to product detail page"
        
        # Send navigation RPC
        result = await self._send_rpc_to_frontend(context, "client.navigate", {"url": url})
        
        if "Successfully" in result:
            context.userdata.current_page = page
            context.userdata.current_product_id = product_id if page == "product_detail" else None
            
            # Provide voice feedback
            page_names = {
                "home": "home page",
                "products": "products directory",
                "cart": "shopping cart",
                "product_detail": f"product details for {product_id}"
            }
            
            return f"Navigated to {page_names.get(page, page)}"
        
        return result
    
    @function_tool
    async def agent_search_products(
        self,
        context: RunContext[HardwareUserData],
        query: str,
        product_type: Optional[str] = None,
        max_price: Optional[float] = None
    ) -> str:
        """
        Search for products based on query and filters.
        
        Args:
            query: Search query (product name, brand, specs)
            product_type: Optional product type filter (cpu, gpu, ram, etc.)
            max_price: Optional maximum price filter
        """
        # First navigate to products page if not already there
        if context.userdata.current_page != "products":
            await self.agent_navigate_to_page(context, "products")
        
        # Fetch actual products from API
        products = await self._fetch_products_from_api(
            search_query=query,
            product_type=product_type,
            max_price=max_price
        )
        
        if products:
            response = f"I found {len(products)} products matching '{query}':\n\n"
            for i, product in enumerate(products[:5], 1):  # Show top 5 results
                response += f"{i}. {product['name']} ({product['brand']}) - ${product['price']} - Product ID: {product['id']}\n"
            
            if len(products) > 5:
                response += f"\n...and {len(products) - 5} more products.\n"
            
            response += "\nWhich product would you like to see? You can say the number or name."
            
            return response
        else:
            return f"I couldn't find any products matching '{query}'. Try different search terms or let me know what type of component you're looking for."
    
    @function_tool
    async def agent_filter_products(
        self,
        context: RunContext[HardwareUserData],
        product_type: str,
        brand: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None
    ) -> str:
        """
        Filter products by type and criteria.
        
        Args:
            product_type: Type of product (cpu, gpu, motherboard, ram, storage, psu, case, cooler)
            brand: Optional brand filter
            min_price: Optional minimum price
            max_price: Optional maximum price
        """
        # First navigate to products page if not already there
        if context.userdata.current_page != "products":
            await self.agent_navigate_to_page(context, "products")
        
        # Fetch and describe filtered products
        products = await self._fetch_products_from_api(
            product_type=product_type,
            brand=brand,
            min_price=min_price,
            max_price=max_price
        )
        
        if products:
            response = f"I'm showing {len(products)} {product_type}s"
            if brand:
                response += f" from {brand}"
            if max_price:
                response += f" under ${max_price}"
            response += ". "
            
            # Highlight top options
            if len(products) >= 5:
                response += f"Top options include the {products[0]['name']} at ${products[0]['price']}, "
                response += f"the {products[1]['name']} at ${products[1]['price']}, "
                response += f"and the {products[2]['name']} at ${products[2]['price']}."
            
            else:
                response += "\n".join([
                    f"{i}. {product['name']} ({product['brand']}) - ${product['price']} - Product ID: {product['id']}"
                    for i, product in enumerate(products, 1)
                ])
            
            # Send filter action to frontend via RPC
            filter_data = {
                "type": product_type,
                "brand": brand,
                "minPrice": min_price,
                "maxPrice": max_price
            }
            await self._send_rpc_to_frontend(context, "client.filter", filter_data)
            
            return response 
        else:
            return f"No {product_type}s found with those filters. Try adjusting your criteria."
    
    @function_tool
    async def agent_open_product(
        self,
        context: RunContext[HardwareUserData],
        product_id: str
    ) -> str:
        """
        Open a specific product detail page.
        
        Args:
            product_id: ID of the product to open
        """
        # Get product details from API
        product = await self._get_product_by_id(product_id.lower())
        
        if product:
            # Send open product action to frontend via RPC
            open_product_data = {
                "productId": product_id.lower()
            }
            await self._send_rpc_to_frontend(context, "client.open_product", open_product_data)
            
            # Update context
            context.userdata.current_page = "product_detail"
            context.userdata.current_product_id = product_id.lower()
            
            specs_summary = ", ".join([f"{k}: {v}" for k, v in list(product.get('specs', {}).items())[:3]])
            return f"Opened {product['name']} - ${product['price']}. {product.get('description', '')} Key specs: {specs_summary}"
        else:
            return f"Sorry, I couldn't find product with ID {product_id.lower()}"
    
    @function_tool
    async def agent_add_to_cart(
        self,
        context: RunContext[HardwareUserData],
        product_id: str,
        quantity: int = 1
    ) -> str:
        """
        Add a product to the shopping cart.
        
        Args:
            product_id: ID of the product to add
            quantity: Quantity to add (default 1)
        """
        # Get product details
        product = await self._get_product_by_id(product_id.lower())
        
        if not product:
            return f"Sorry, couldn't find product {product_id}"
        
        # Send add to cart action to frontend via RPC
        cart_data = {
            "productId": product_id.lower(),
            "qty": quantity
        }
        await self._send_rpc_to_frontend(context, "client.add_to_cart", cart_data)
        
        # Update current build tracking
        product_type = product.get('type', 'unknown')
        context.userdata.current_build[product_type] = product_id.lower()
        context.userdata.cart_items.append({
            "id": product_id.lower(),
            "name": product['name'],
            "price": product['price'],
            "quantity": quantity
        })
        
        response = f"Added {product['name']} to your cart."
        
        # Check if we should suggest compatibility check
        if len(context.userdata.current_build) > 1:
            response += " Would you like me to check compatibility with your other components?"
        
        return response
    
    @function_tool
    async def agent_check_compatibility(
        self,
        context: RunContext[HardwareUserData]
    ) -> str:
        """
        Check compatibility of components in the current build.
        """
        if not context.userdata.current_build:
            return "You haven't selected any components yet. Start by choosing a CPU or motherboard."
        
        part_ids = list(context.userdata.current_build.values())
        compatibility_result = await self._check_compatibility_api(part_ids)
        
        if compatibility_result["valid"]:
            response = "Good news! All your selected components are compatible.\n"
            if compatibility_result.get("warnings"):
                response += "\nHowever, I have some recommendations:\n"
                for warning in compatibility_result["warnings"]:
                    response += f"- {warning.get('message', '')}\n"
        else:
            response = "I found some compatibility issues:\n\n"
            for error in compatibility_result.get("errors", []):
                response += f"❌ {error.get('message', '')}\n"
                if 'fix' in error:
                    response += f"   Fix: {error['fix']}\n\n"
        
        # Send compatibility check result to frontend via RPC
        compat_data = {
            "selectionIds": part_ids,
            "result": compatibility_result
        }
        await self._send_rpc_to_frontend(context, "client.compatibility", compat_data)
        
        return response
    
    @function_tool
    async def agent_recommend_build(
        self,
        context: RunContext[HardwareUserData],
        budget: float,
        use_case: str = "gaming"
    ) -> str:
        """
        Recommend a complete PC build based on budget and use case.
        
        Args:
            budget: Budget in dollars
            use_case: Use case (gaming, workstation, or general)
        """
        if use_case not in ["gaming", "workstation", "general"]:
            use_case = "gaming"
        
        build_result = await self._recommend_build_api(budget, use_case)
        
        if build_result and "build" in build_result:
            response = f"Here's my recommended {use_case} build for ${budget}:\n\n"
            
            for component_type, component in build_result["build"].items():
                response += f"{component_type}: {component['name']} - ${component['price']}\n"
            
            response += f"\nTotal: ${build_result['total_price']}"
            
            if build_result.get("within_budget"):
                response += f" (within your ${budget} budget)\n"
            else:
                response += f" (slightly over your ${budget} budget)\n"
            
            response += "\nWould you like me to add these components to your cart?"
            
            # Send recommendation to frontend via RPC
            recommend_data = {
                "build": build_result.get("part_ids", []),
                "total_price": build_result["total_price"]
            }
            await self._send_rpc_to_frontend(context, "client.recommendation", recommend_data)
            
            return response
        else:
            return f"I'm having trouble generating a build recommendation for ${budget}. Could you try a different budget or let me help you choose components individually?"
    
    @function_tool
    async def agent_show_cart(
        self,
        context: RunContext[HardwareUserData]
    ) -> str:
        """Show the current shopping cart contents."""
        # Open cart drawer via RPC
        await self._send_rpc_to_frontend(context, "client.show_cart", {})
        
        if context.userdata.cart_items:
            response = "Here's what's in your cart:\n"
            total = 0
            
            for item in context.userdata.cart_items:
                item_total = item['price'] * item.get('quantity', 1)
                response += f"- {item['name']} (${item['price']}) x{item.get('quantity', 1)} = ${item_total}\n"
                total += item_total
            
            response += f"\nTotal: ${total:.2f}"
            
            if len(context.userdata.current_build) > 1:
                response += "\n\nWould you like me to check compatibility?"
            
            return response
        else:
            return "Your cart is empty. Would you like me to help you find some components?"
    
    @function_tool
    async def agent_list_products(
        self,
        context: RunContext[HardwareUserData],
        product_type: Optional[str] = None,
        limit: int = 5
    ) -> str:
        """
        List available products with basic information.
        
        Args:
            product_type: Optional type filter (cpu, gpu, ram, etc.)
            limit: Maximum number of products to show (default 5)
        """
        # Fetch products from API
        products = await self._fetch_products_from_api(product_type=product_type)
        
        if not products:
            return "Sorry, I couldn't retrieve the product list. Please make sure the server is running."

        # Send filter action to frontend via RPC
        filter_data = {
            "type": product_type
        }
        await self._send_rpc_to_frontend(context, "client.filter", filter_data)
        
        total_count = len(products)
        products_to_show = products[:limit]
        
        if product_type:
            response = f"Here are {product_type}s available:\n"
        else:
            response = f"Here are the first {limit} products from {total_count} total:\n"
        
        for i, product in enumerate(products_to_show, 1):
            response += f"{i}. {product['name']} ({product['brand']}) - ${product['price']} - Product ID: {product['id']}\n"
        
        if total_count > limit:
            response += f"\n...and {total_count - limit} more products\n"
        
        response += "\nYou can open any product by saying its number or search for specific components."
        return response
