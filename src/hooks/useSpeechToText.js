import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Progressive-enhancement voice-to-text hook using native SpeechRecognition when available.
 * Fails gracefully with zero errors if unsupported or offline.
 */
export function useSpeechToText({ onResult } = {}) {
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');

  const SpeechRecognitionImpl =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;
  const supported = Boolean(SpeechRecognitionImpl);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore teardown error
        }
      }
    };
  }, []);

  const toggleListening = useCallback(() => {
    if (!SpeechRecognitionImpl) {
      setError('Voice input is not supported in this browser.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    setError('');
    try {
      const recognition = new SpeechRecognitionImpl();
      recognition.lang = navigator.language || 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript && onResult) {
          onResult(transcript);
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
          setError('Microphone permission was declined. You can type anytime.');
        } else {
          setError('Voice capture paused. You can type or try again.');
        }
        setListening(false);
      };

      recognition.onend = () => setListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setError('Unable to start voice capture right now.');
      setListening(false);
    }
  }, [SpeechRecognitionImpl, listening, onResult]);

  return { supported, listening, error, toggleListening };
}
