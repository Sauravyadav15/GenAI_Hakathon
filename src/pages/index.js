'use client';

import { useState, useRef, useEffect } from 'react';

export default function VoiceToText() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check if browser supports the Web Speech API
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setIsSupported(false);
      return;
    }

    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscript(finalTranscript + interimTranscript);
    };

    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error', event.error);
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const clearText = () => {
    setTranscript('');
  };

  return (
    <div className="container">
      <main className="main">
        <h1 className="title">Voice to Text Converter</h1>
        
        {!isSupported ? (
          <div className="error">
            <p>Sorry, your browser doesn't support speech recognition.</p>
            <p>Please try Chrome, Edge, or another supported browser.</p>
          </div>
        ) : (
          <>
            <div className="recording-section">
              <button 
                className={`record-button ${isRecording ? 'recording' : ''}`}
                onClick={handleToggleRecording}
              >
                {isRecording ? (
                  <>
                    <span className="pulse"></span>
                    Stop Recording
                  </>
                ) : (
                  'Record My Voice'
                )}
              </button>
              
              {isRecording && (
                <div className="recording-indicator">
                  <span className="dot"></span>
                  Recording...
                </div>
              )}
            </div>
            
            <div className="text-output">
              <div className="text-header">
                <h2>Transcribed Text</h2>
                <button className="clear-button" onClick={clearText}>Clear</button>
              </div>
              <textarea 
                className="transcript-box"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Your transcribed text will appear here..."
                rows="6"
              />
            </div>
            
            <div className="instructions">
              <h3>How to use:</h3>
              <ol>
                <li>Click the "Record My Voice" button</li>
                <li>Speak clearly into your microphone</li>
                <li>Click "Stop Recording" when finished</li>
                <li>Edit the text if needed</li>
              </ol>
              <p className="note">Note: For best results, use Chrome or Edge in a quiet environment.</p>
            </div>
          </>
        )}
      </main>

      <style jsx>{`
        .container {
          min-height: 100vh;
          padding: 0 0.5rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        }

        .main {
          padding: 2rem;
          width: 100%;
          max-width: 800px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        }

        .title {
          margin: 0 0 2rem;
          line-height: 1.15;
          font-size: 2.5rem;
          text-align: center;
          color: #333;
        }

        .recording-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 2rem;
        }

        .record-button {
          padding: 1rem 2rem;
          font-size: 1.2rem;
          font-weight: bold;
          color: white;
          background-color: #0070f3;
          border: none;
          border-radius: 50px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.3s ease;
          box-shadow: 0 4px 6px rgba(0, 112, 243, 0.3);
        }

        .record-button:hover {
          background-color: #0056b3;
          transform: translateY(-2px);
        }

        .record-button.recording {
          background-color: #e74c3c;
        }

        .record-button.recording:hover {
          background-color: #c0392b;
        }

        .pulse {
          width: 12px;
          height: 12px;
          background-color: #fff;
          border-radius: 50%;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7);
          }
          70% {
            transform: scale(1);
            box-shadow: 0 0 0 10px rgba(255, 255, 255, 0);
          }
          100% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
          }
        }

        .recording-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 1rem;
          color: #e74c3c;
          font-weight: bold;
        }

        .dot {
          width: 10px;
          height: 10px;
          background-color: #e74c3c;
          border-radius: 50%;
          animation: blink 1s infinite;
        }

        @keyframes blink {
          0% { opacity: 1; }
          50% { opacity: 0.3; }
          100% { opacity: 1; }
        }

        .text-output {
          margin-bottom: 2rem;
        }

        .text-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .text-header h2 {
          margin: 0;
          color: #333;
        }

        .clear-button {
          padding: 0.5rem 1rem;
          background-color: #95a5a6;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        .clear-button:hover {
          background-color: #7f8c8d;
        }

        .transcript-box {
          width: 100%;
          padding: 1rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 1rem;
          resize: vertical;
          min-height: 150px;
        }

        .instructions {
          background-color: #f8f9fa;
          padding: 1.5rem;
          border-radius: 8px;
        }

        .instructions h3 {
          margin-top: 0;
          color: #333;
        }

        .instructions ol {
          padding-left: 1.5rem;
        }

        .instructions li {
          margin-bottom: 0.5rem;
        }

        .note {
          font-style: italic;
          color: #7f8c8d;
          margin-bottom: 0;
        }

        .error {
          text-align: center;
          color: #e74c3c;
          padding: 2rem;
          background-color: #fadbd8;
          border-radius: 8px;
        }

        @media (max-width: 600px) {
          .main {
            padding: 1.5rem;
          }
          
          .title {
            font-size: 2rem;
          }
          
          .record-button {
            padding: 0.8rem 1.5rem;
            font-size: 1rem;
          }
        }
      `}</style>

      <style jsx global>{`
        body {
          margin: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
            'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
            sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>
    </div>
  );
}