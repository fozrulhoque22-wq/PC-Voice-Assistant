import { useEffect, useRef, useState } from 'react';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import './App.css';
const PCService = registerPlugin('PCService');
export default function App() {
  const [listening, setListening] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [message, setMessage] = useState(
    'Namaste! Main PC hoon. Mujhe ON karke baat karein.'
  );

  const activeRef = useRef(false);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);

    window.addEventListener('online', update);
    window.addEventListener('offline', update);

    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      activeRef.current = false;
    };
  }, []);

  const speak = async (text) => {
    setMessage(text);
    try {
      if (Capacitor.isNativePlatform()) {
        await TextToSpeech.speak({
          text,
          lang: 'hi-IN',
          rate: 1.0
        });
      }
    } catch (error) {
      console.log('Speech error:', error);
    }
  };

  const wait = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const handleWords = async (words) => {
    const command = words.toLowerCase();

    if (command.includes('pc')) {
      await speak('Ji, PC sun raha hai. Bataiye.');
    } else if (
      command.includes('hello') ||
      command.includes('namaste') ||
      command.includes('हेलो')
    ) {
        } else if (command.includes('time batao') || command.includes('kitne baje')) {
      await speak('Abhi time hai ' + new Date().toLocaleTimeString('en-IN'));
    } else if (command.includes('date batao') || command.includes('aaj ki date')) {
      await speak('Aaj ki tareekh hai ' + new Date().toLocaleDateString('en-IN'));  await speak('Namaste! Main aapka voice assistant PC hoon.');
    } else if (command.includes('band ho jao')) {
      activeRef.current = false;
      await speak('PC listening band kar raha hai.');
    } else if (online) {
      await speak(
        'Aapne kaha: ' + words +
        '. Online AI service abhi connect nahi hai.'
      );
    } else {
      await speak(
        'Internet connection nahi hai. PC offline mode mein hai.'
      );
    }
  };
  const startListening = async () => {
  if (activeRef.current) return;

    if (!Capacitor.isNativePlatform()) {
      await speak('PC ko Android app mein chalao.');
      return;
    }

    try {
      const permission = await SpeechRecognition.requestPermissions();

      if (permission.speechRecognition !== 'granted') {
        await speak('Microphone permission allow karo.');
        return;
      }
      await PCService.start();
      activeRef.current = true;
      setListening(true);
      setMessage('PC sun raha hai...');

      while (activeRef.current) {
        try {
          const result = await SpeechRecognition.start({
            language: 'hi-IN',
            maxResults: 1,
            popup: false,
            partialResults: false
          });

          const words = result.matches?.[0]?.trim();

          if (words && activeRef.current) {
            await handleWords(words);
          }
        } catch (error) {
          console.log('Recognition error:', error);
          if (activeRef.current) {
            setMessage('PC dobara sunne ki koshish kar raha hai...');
            await wait(1000);
          }
        }

        if (activeRef.current) {
          await wait(400);
        }
      }
    } catch (error) {
      console.log('Start error:', error);
      setMessage('Voice recognition start nahi hua.');
    } finally {
      activeRef.current = false;
     await PCService.stop();
      setListening(false);
    }
  };

  const stopListening = async () => {
    activeRef.current = false;
    await PCService.stop();
    setListening(false);

    try {
      await SpeechRecognition.stop();
    } catch (error) {
      console.log('Stop error:', error);
    }

    setMessage('PC band hai. Dobara ON karne ke liye tap karein.');
  };

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">P</span>
          PC AI
        </div>
        <div className="status">
          <span className={`dot ${online ? 'online' : 'offline'}`} />
          {online ? 'ONLINE' : 'OFFLINE'}
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow">YOUR PERSONAL AI ASSISTANT</div>
        <h1>HELLO, I'M <span>PC</span></h1>
        <p>Your voice. Your assistant. Your world.</p>

        <button
          className={`orb-button ${listening ? 'active' : ''}`}
          onClick={listening ? stopListening : startListening}
        >
          <span className="orb-ring ring-one" />
          <span className="orb-ring ring-two" />
          <span className="orb-core">
            <span className="mic">🎙️</span>
            <span className="orb-label">
              {listening ? 'ON' : 'OFF'}
            </span>
          </span>
        </button>

        <div className="listen-text">
          {listening ? 'PC IS LISTENING...' : 'TAP TO START'}
        </div>

        <div className="message">{message}</div>
      </section>

      <section className="features">
        <div className="feature-card">
          <span>🎙️</span>
          <div>
            <strong>{listening ? 'ACTIVE' : 'VOICE'}</strong>
            <small>{listening ? 'Listening on' : 'Voice control'}</small>
          </div>
        </div>

        <div className="feature-card">
          <span>🌐</span>
          <div>
            <strong>{online ? 'ONLINE' : 'OFFLINE'}</strong>
            <small>Connection status</small>
          </div>
        </div>

        <div className="feature-card">
          <span>🔊</span>
          <div>
            <strong>SMART</strong>
            <small>Voice response</small>
          </div>
        </div>
      </section>

      <footer>POWERED BY PC AI <span>•</span> VERSION 1.0</footer>
    </main>
  );
}
