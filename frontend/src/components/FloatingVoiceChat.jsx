import { useCallback, useState } from 'react';
import { LiveKitRoom, RoomAudioRenderer, useRoomContext } from "@livekit/components-react";
import "@livekit/components-styles";
import ApiService from "../services/api";
import VoiceAgentConnector from "./VoiceAgentConnector";
import VoiceAssistantControlBar from './VoiceAssistantControlBar';
import { livekitConfig } from "../config/livekit";
import './FloatingVoiceChat.css';

const FloatingVoiceChat = ({ onConnect, onDisconnect, onMute }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [token, setToken] = useState(null);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const getToken = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await ApiService.getVoiceToken();
      
      console.log('Token received successfully');
      console.log('Room name:', response.room);
      console.log('Token length:', response.token.length);
      setToken(response.token);
      setRoom(response.room);
      setIsConnected(true);
      setIsExpanded(true);
      onConnect?.();
    } catch (error) {
      console.error('Error getting token:', error);
      setError((error).message || 'فشل في الاتصال بالخادم. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  }, [onConnect]);

  const handleConnect = () => {
    if (!isConnected) {
      getToken(); // Start session immediately
    } else {
      setIsExpanded(!isExpanded);
    }
  };

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    onMute?.(newMutedState);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setIsExpanded(false);
    setIsMuted(false);
    onDisconnect?.();
    setToken(null);
    setRoom(null);
  };

  const handleLiveKitError = (error) => {
    console.error('LiveKit room error:', error);
    setError('خطأ في الاتصال. يرجى المحاولة مرة أخرى.');
    handleDisconnect();
  };

  const handleLiveKitDisconnected = () => {
    handleDisconnect();
  };

  return (
    <div className="floating-voice-chat">
      <div 
        className={`voice-chat-widget ${isExpanded ? 'expanded' : ''}`}
      >
        {!isExpanded ? (
          /* Initial Button State */
          <button
            onClick={handleConnect}
            disabled={isLoading}
            className="voice-chat-button"
          >
            {isLoading ? (
              <div className="spinner"></div>
            ) : isConnected ? (
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            ) : (
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            )}
          </button>
         ) : (
           /* Expanded State */
           <div className="voice-chat-expanded">
             <div className="voice-chat-content">
               {token ? (
                 <div className="livekit-container">
                   <LiveKitRoom
                     serverUrl={import.meta.env.VITE_LIVEKIT_URL}
                     token={token}
                     connect={true}
                     video={false}
                     audio={true}
                     options={{
                       audio: {
                         chunkSize: livekitConfig.audio.chunkSize
                       }
                     }}
                     onError={handleLiveKitError}
                     onDisconnected={handleLiveKitDisconnected}
                   >
                     <RoomAudioRenderer />
                     <LiveKitRoomContent />
                   </LiveKitRoom>
                   
                   {error && (
                     <div className="error-message">
                       {error}
                     </div>
                   )}
                 </div>
               ) : (
                 <div className="loading-container">
                   <div className="spinner"></div>
                   <p style={{ marginTop: '16px', color: '#3E355A', textAlign: 'center' }}>
                     جاري الاتصال...
                   </p>
                 </div>
               )}
             </div>
           </div>
         )}
      </div>
    </div>
  );
};

// Inner component that has access to the room context
const LiveKitRoomContent = () => {
  const room = useRoomContext();
  
  return (
    <>
      <VoiceAssistantControlBar />
      <VoiceAgentConnector room={room} />
    </>
  );
};

export default FloatingVoiceChat;

