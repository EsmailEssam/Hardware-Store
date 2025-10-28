import { Track } from 'livekit-client';
import * as React from 'react';
import {
  TrackToggle,
  useLocalParticipantPermissions,
  usePersistentUserChoices,
  StartMediaButton,
  BarVisualizer,
  DisconnectButton,
  useVoiceAssistant,
} from '@livekit/components-react';
import './VoiceAssistantControlBar.css';

/** @beta */
export function VoiceAssistantControlBar({
  controls,
  saveUserChoices = true,
  onDeviceError,
  ...props
}) {
  const visibleControls = { leave: true, microphone: true, ...controls };

  const localPermissions = useLocalParticipantPermissions();
  const { state, audioTrack } = useVoiceAssistant();

  if (!localPermissions) {
    visibleControls.microphone = false;
  } else {
    visibleControls.microphone ??= localPermissions.canPublish;
  }

  const htmlProps = { 
    ...props, 
    className: `lk-agent-control-bar${props.className ? ' ' + props.className : ''}`,
  };

  const { saveAudioInputEnabled, saveAudioInputDeviceId } = usePersistentUserChoices({
    preventSave: !saveUserChoices,
  });

  const microphoneOnChange = React.useCallback(
    (enabled, isUserInitiated) => {
      if (isUserInitiated) {
        saveAudioInputEnabled(enabled);
      }
    },
    [saveAudioInputEnabled],
  );

  // Always use default audio input device
  React.useEffect(() => {
    saveAudioInputDeviceId('default');
  }, [saveAudioInputDeviceId]);

  return (
    <div {...htmlProps}>
      {visibleControls.microphone && (
        <div className="lk-button-group">
          <TrackToggle
            source={Track.Source.Microphone}
            showIcon={true}
            onChange={microphoneOnChange}
            onDeviceError={(error) => onDeviceError?.({ source: Track.Source.Microphone, error })}
          >
          </TrackToggle>
        </div>
      )}

      <div className="lk-agent-visualizer">
        <BarVisualizer 
          state={state} 
          barCount={15} 
          trackRef={audioTrack} 
          options={{ minHeight: 8 }}
        />
      </div>

      {visibleControls.leave && <DisconnectButton>{'X'}</DisconnectButton>}
      <StartMediaButton />
    </div>
  );
}

export default VoiceAssistantControlBar;

