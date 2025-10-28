import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useBuild } from '../context/BuildContext';

const VoiceAgentConnector = ({ room }) => {
  const navigate = useNavigate();
  const { addToCart, openCart } = useCart();
  const { addToBuild, openCompatibilityModal } = useBuild();

  useEffect(() => {
    if (!room || !room.localParticipant) {
      console.log("VoiceAgentConnector: Room or localParticipant not available");
      return;
    }

    console.log("VoiceAgentConnector: Setting up hardware store action handlers");

    // Handle data channel messages from the agent
    const handleDataReceived = async (data) => {
      try {
        if (data.topic === 'hardware_action') {
          const action = JSON.parse(data.data);
          console.log("Received hardware action:", action);
          
          switch (action.action) {
            case 'open_product':
              if (action.productId) {
                navigate(`/product/${action.productId}`);
              }
              break;
              
            case 'add_to_cart':
              if (action.productId) {
                // Fetch product details and add to cart
                try {
                  const response = await fetch(`http://localhost:8090/api/products/${action.productId}`);
                  if (response.ok) {
                    const product = await response.json();
                    addToCart(product, action.qty || 1);
                    console.log("✅ Added product to cart:", product.name);
                  } else {
                    console.error("Failed to fetch product:", response.status);
                  }
                } catch (error) {
                  console.error("Error adding product to cart:", error);
                }
              }
              break;
              
            case 'show_cart':
              openCart();
              break;
              
            case 'search':
              if (action.query) {
                navigate(`/products?search=${encodeURIComponent(action.query)}`);
              }
              break;
              
            case 'filter':
              if (action.type || action.brand || action.minPrice || action.maxPrice) {
                const params = new URLSearchParams();
                if (action.type) params.set('type', action.type);
                if (action.brand) params.set('brand', action.brand);
                if (action.minPrice) params.set('min_price', action.minPrice);
                if (action.maxPrice) params.set('max_price', action.maxPrice);
                console.log("🔍 Navigating to filtered products:", params.toString());
                navigate(`/products?${params.toString()}`);
              }
              break;
              
            case 'check_compatibility':
              if (action.selectionIds && action.result) {
                // Handle compatibility result
                if (action.result.errors.length > 0) {
                  openCompatibilityModal();
                }
              }
              break;
              
            case 'show_recommendation':
              if (action.build) {
                // Navigate to build page or show recommendation modal
                navigate('/build');
              }
              break;
              
            case 'navigate':
              if (action.page) {
                navigate(action.page);
              }
              break;
              
            default:
              console.log("Unknown action:", action.action);
          }
        }
      } catch (error) {
        console.error("Error handling hardware action:", error);
      }
    };

    // Subscribe to data channel
    room.on('data_received', handleDataReceived);

    // RPC handlers for all agent actions
    const handleNavigateRpc = async (rpcInvocation) => {
      try {
        const payload = JSON.parse(rpcInvocation.payload);
        if (payload && payload.url) {
          navigate(payload.url);
          return JSON.stringify({ success: true, message: `Navigated to ${payload.url}` });
        }
        return JSON.stringify({ success: false, message: "Invalid navigation data" });
      } catch (error) {
        return JSON.stringify({ success: false, message: `Error: ${error.message}` });
      }
    };

    const handleAddToCartRpc = async (rpcInvocation) => {
      try {
        const payload = JSON.parse(rpcInvocation.payload);
        if (payload && payload.productId) {
          // Fetch product details and add to cart
          const response = await fetch(`http://localhost:8090/api/products/${payload.productId}`);
          if (response.ok) {
            const product = await response.json();
            addToCart(product, payload.qty || 1);
            console.log("✅ Added product to cart:", product.name);
            return JSON.stringify({ success: true, message: `Added ${product.name} to cart` });
          } else {
            return JSON.stringify({ success: false, message: "Failed to fetch product" });
          }
        }
        return JSON.stringify({ success: false, message: "Invalid product data" });
      } catch (error) {
        return JSON.stringify({ success: false, message: `Error: ${error.message}` });
      }
    };

    const handleOpenProductRpc = async (rpcInvocation) => {
      try {
        const payload = JSON.parse(rpcInvocation.payload);
        if (payload && payload.productId) {
          navigate(`/product/${payload.productId}`);
          return JSON.stringify({ success: true, message: `Opened product ${payload.productId}` });
        }
        return JSON.stringify({ success: false, message: "Invalid product data" });
      } catch (error) {
        return JSON.stringify({ success: false, message: `Error: ${error.message}` });
      }
    };

    const handleFilterRpc = async (rpcInvocation) => {
      try {
        const payload = JSON.parse(rpcInvocation.payload);
        const params = new URLSearchParams();
        if (payload.type) params.set('type', payload.type);
        if (payload.brand) params.set('brand', payload.brand);
        if (payload.minPrice) params.set('min_price', payload.minPrice);
        if (payload.maxPrice) params.set('max_price', payload.maxPrice);
        
        console.log("🔍 Navigating to filtered products:", params.toString());
        navigate(`/products?${params.toString()}`);
        return JSON.stringify({ success: true, message: "Applied filters" });
      } catch (error) {
        return JSON.stringify({ success: false, message: `Error: ${error.message}` });
      }
    };

    const handleShowCartRpc = async (rpcInvocation) => {
      try {
        openCart();
        return JSON.stringify({ success: true, message: "Opened cart" });
      } catch (error) {
        return JSON.stringify({ success: false, message: `Error: ${error.message}` });
      }
    };

    const handleCompatibilityRpc = async (rpcInvocation) => {
      try {
        const payload = JSON.parse(rpcInvocation.payload);
        if (payload && payload.result) {
          if (payload.result.errors && payload.result.errors.length > 0) {
            openCompatibilityModal();
          }
          return JSON.stringify({ success: true, message: "Checked compatibility" });
        }
        return JSON.stringify({ success: false, message: "Invalid compatibility data" });
      } catch (error) {
        return JSON.stringify({ success: false, message: `Error: ${error.message}` });
      }
    };

    const handleRecommendationRpc = async (rpcInvocation) => {
      try {
        const payload = JSON.parse(rpcInvocation.payload);
        if (payload && payload.build) {
          navigate('/build');
          return JSON.stringify({ success: true, message: "Showing build recommendation" });
        }
        return JSON.stringify({ success: false, message: "Invalid recommendation data" });
      } catch (error) {
        return JSON.stringify({ success: false, message: `Error: ${error.message}` });
      }
    };

    // Register RPC methods
    room.localParticipant.registerRpcMethod("client.navigate", handleNavigateRpc);
    room.localParticipant.registerRpcMethod("client.add_to_cart", handleAddToCartRpc);
    room.localParticipant.registerRpcMethod("client.open_product", handleOpenProductRpc);
    room.localParticipant.registerRpcMethod("client.filter", handleFilterRpc);
    room.localParticipant.registerRpcMethod("client.show_cart", handleShowCartRpc);
    room.localParticipant.registerRpcMethod("client.compatibility", handleCompatibilityRpc);
    room.localParticipant.registerRpcMethod("client.recommendation", handleRecommendationRpc);

    // Send acknowledgment to agent that frontend is ready
    const sendReadySignal = async () => {
      try {
        await room.localParticipant.publishData(
          JSON.stringify({ type: 'frontend_ready', version: '2.0' }),
          { reliable: true, topic: 'frontend_status' }
        );
      } catch (error) {
        console.error("Error sending ready signal:", error);
      }
    };

    sendReadySignal();

    // Cleanup
    return () => {
      if (room) {
        room.off('data_received', handleDataReceived);
        if (room.localParticipant) {
          room.localParticipant.unregisterRpcMethod("client.navigate");
          room.localParticipant.unregisterRpcMethod("client.add_to_cart");
          room.localParticipant.unregisterRpcMethod("client.open_product");
          room.localParticipant.unregisterRpcMethod("client.filter");
          room.localParticipant.unregisterRpcMethod("client.show_cart");
          room.localParticipant.unregisterRpcMethod("client.compatibility");
          room.localParticipant.unregisterRpcMethod("client.recommendation");
        }
      }
    };
  }, [room, navigate, addToCart, openCart, addToBuild, openCompatibilityModal]);

  return null;
};

export default VoiceAgentConnector;