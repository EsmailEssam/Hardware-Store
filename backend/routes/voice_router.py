import uuid
import os
from typing import List
import logging
from fastapi import APIRouter, HTTPException, status
from livekit import api
from livekit.api import LiveKitAPI, ListRoomsRequest

from dotenv import load_dotenv

load_dotenv()

# Configure logger
logger = logging.getLogger(__name__)

voice_router = APIRouter(prefix='/api/voice', tags=['voice'])

async def generate_room_name() -> str:
    """
    Generate a unique room name that doesn't conflict with existing rooms.
    
    Returns:
        str: A unique room name in format 'room-{8_char_uuid}'
        
    Raises:
        ValueError: If unable to generate unique room name after maximum attempts
        Exception: For LiveKit API connection or other unexpected errors
    """
    max_attempts = 10
    attempt = 0
    
    logger.info("Generating unique room name")
    
    try:
        while attempt < max_attempts:
            name = "room-" + str(uuid.uuid4())[:8]
            logger.debug(f"Generated candidate room name: {name} (attempt {attempt + 1})")
            
            try:
                rooms = await get_rooms()
                if name not in rooms:
                    logger.info(f"Successfully generated unique room name: {name}")
                    return name
                else:
                    logger.debug(f"Room name {name} already exists, trying again")
                    
            except Exception as e:
                logger.error(f"Error checking existing rooms on attempt {attempt + 1}: {e}")
                # If we can't check existing rooms, we'll still return the generated name
                # This prevents the service from being completely blocked by LiveKit issues
                if attempt == max_attempts - 1:
                    logger.warning(f"Unable to verify room uniqueness, using generated name: {name}")
                    return name
                    
            attempt += 1
        
        # If we've exhausted all attempts
        logger.error(f"Failed to generate unique room name after {max_attempts} attempts")
        raise ValueError(f"Unable to generate unique room name after {max_attempts} attempts")
        
    except Exception as e:
        if isinstance(e, ValueError):
            raise
        logger.error(f"Unexpected error in room name generation: {e}")
        raise Exception(f"Failed to generate room name: {e}")


async def get_rooms() -> List[str]:
    """
    Retrieve list of existing room names from LiveKit.
    
    Returns:
        List[str]: List of existing room names
        
    Raises:
        ConnectionError: If unable to connect to LiveKit API
        ValueError: If LiveKit credentials are invalid
        Exception: For other LiveKit API errors
    """
    livekit_api = None
    
    try:
        logger.debug("Fetching existing rooms from LiveKit API")
        
        # Validate environment variables
        api_key = os.getenv("LIVEKIT_API_KEY")
        api_secret = os.getenv("LIVEKIT_API_SECRET")
        
        if not api_key:
            logger.error("LIVEKIT_API_KEY environment variable not set")
            raise ValueError("LiveKit API key not configured")
            
        if not api_secret:
            logger.error("LIVEKIT_API_SECRET environment variable not set")
            raise ValueError("LiveKit API secret not configured")
        
        # Validate credentials format
        if not api_key.strip() or not api_secret.strip():
            logger.error("Empty LiveKit credentials provided")
            raise ValueError("Invalid LiveKit credentials: credentials cannot be empty")
        
        # Initialize LiveKit API
        livekit_api = LiveKitAPI()
        
        # Fetch rooms
        rooms_response = await livekit_api.room.list_rooms(ListRoomsRequest())
        
        if not rooms_response:
            logger.warning("Received empty response from LiveKit API")
            return []
        
        room_names = [room.name for room in rooms_response.rooms if room.name]
        logger.info(f"Successfully fetched {len(room_names)} existing rooms from LiveKit")
        logger.debug(f"Existing rooms: {room_names}")
        
        return room_names
        
    except ValueError:
        raise
    except ConnectionError as e:
        logger.error(f"Connection error while fetching rooms: {e}")
        raise ConnectionError(f"Unable to connect to LiveKit API: {e}")
    except Exception as e:
        logger.error(f"Unexpected error while fetching rooms: {e}")
        raise Exception(f"Failed to fetch rooms from LiveKit: {e}")
    finally:
        # Ensure API connection is properly closed
        if livekit_api:
            try:
                await livekit_api.aclose()
                logger.debug("LiveKit API connection closed")
            except Exception as e:
                logger.warning(f"Error closing LiveKit API connection: {e}")


@voice_router.post("/getToken")
async def get_token():
    """
    Generate a LiveKit access token for a user to join a voice room.
    
    Args:
        None
        
    Returns:
        dict: Dictionary containing JWT token and room name
        
    Raises:
        HTTPException: Various HTTP errors based on the type of failure
    """
    # Generate a server-side identity
    name = f"Guest-{uuid.uuid4().hex[:8]}"
    logger.info(f"Processing voice token request for generated user: {name}")
    
    try:
        # Generate unique room name
        room = await generate_room_name()
        logger.info(f"Generated room '{room}' for user '{name}'")
        
        # Validate LiveKit credentials
        api_key = os.getenv("LIVEKIT_API_KEY")
        api_secret = os.getenv("LIVEKIT_API_SECRET")
        
        if not api_key or not api_secret:
            logger.error("LiveKit credentials not properly configured")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Voice service configuration error"
            )
        
        # Create access token
        logger.debug(f"Creating LiveKit access token for user '{name}' in room '{room}'")
        
        token = api.AccessToken(api_key, api_secret) \
            .with_identity(name) \
            .with_name(name) \
            .with_grants(api.VideoGrants(
                room_join=True,
                room=room
            ))
        
        # Generate JWT
        jwt_token = token.to_jwt()
        
        if not jwt_token:
            logger.error("Failed to generate JWT token")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate access token"
            )
        
        logger.info(f"Successfully generated voice token for user '{name}' in room '{room}'")
        logger.debug(f"Token length: {len(jwt_token)} characters")
        
        return {"token": jwt_token, "room": room}
        
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Configuration error for user '{name}': {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Voice service configuration error"
        )
    except ConnectionError as e:
        logger.error(f"LiveKit connection error for user '{name}': {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Voice service temporarily unavailable"
        )
    except Exception as e:
        logger.error(f"Unexpected error generating token for user '{name}': {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error while generating voice token"
        )