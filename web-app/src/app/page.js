"use client";
import React, { useEffect, useRef, useState } from 'react';
import { AudioProcessor } from './utils/AudioProcessor';
import { Visualizer } from './utils/Visualizer';

export default function Home() {
  const canvasRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState("Waiting for input...");
  const [transcript, setTranscript] = useState("");
  const audioProcessorRef = useRef(null);
  const visualizerRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      if (visualizerRef.current) visualizerRef.current.resize();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const startListening = async () => {
    try {
      setIsListening(true);
      setStatus("Requesting microphone access...");

      // 1. Audio Context & Visualizer
      if (!audioProcessorRef.current) {
        audioProcessorRef.current = new AudioProcessor();
      }
      await audioProcessorRef.current.initialize();

      if (!visualizerRef.current && canvasRef.current) {
        visualizerRef.current = new Visualizer(canvasRef.current);
      }

      visualizerRef.current.start((time) => {
        const freqData = audioProcessorRef.current.getFrequencyData();
        visualizerRef.current.draw(freqData);
      });

      // 2. Speech Recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event) => {
          let fullTranscript = '';
          for (let i = 0; i < event.results.length; ++i) {
            fullTranscript += event.results[i][0].transcript;
          }
          setTranscript(fullTranscript);
        };

        recognitionRef.current.onerror = (event) => {
          console.error("Speech recognition error", event.error);
        };

        recognitionRef.current.onend = () => {
          // Optional: Auto-restart if we want 'always on' listening during the session
          // if (isListening) recognitionRef.current.start();
        };

        recognitionRef.current.start();
      } else {
        console.warn("Speech Recognition API not supported in this browser.");
        setTranscript("Speech Recognition not supported in this browser. Please use Chrome.");
      }

      setStatus("Listening...");

    } catch (error) {
      console.error("Initialization failed:", error);
      setStatus("Error: " + error.message);
      setIsListening(false);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Sonic<span className="highlight">Circle</span></h1>
        <p>High-Fidelity Real-Time Audio Visualization</p>
      </header>

      <main>
        <div className="visualizer-container">
          <canvas ref={canvasRef} id="visualizerCanvas"></canvas>
          <div className="center-content">
            {!isListening && (
              <button onClick={startListening} className="glow-button">Start Listening</button>
            )}
            <div className="text-display">
              <p className={`status ${!isListening && status === 'Listening...' ? 'hidden' : ''}`}
                style={{ opacity: isListening && status === 'Listening...' ? 0 : 1, display: isListening ? 'none' : 'block' }}>
                {status}
              </p>

              {isListening && (
                <p className="transcript neon-text">
                  {transcript || "Say something..."}
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer>
        <div className="controls">
        </div>
      </footer>
    </div>
  );
}
