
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
    'Namaste! Main PC hoon. ON karke baat karein.'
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

  const handleWords = async (words) => {
    const command = words.toLowerCase();

    if (command.includes('band ho jao') ||
        command.includes('stop listening')) {
      await stopListening();
      await speak('PC listening band kar raha hai.');
      return;
    }

    if (command.includes('pc')) {
      await speak('Ji, PC sun raha hai. Bataiye.');
    } else if (
      command.includes('hello') ||
      command.includes('namaste') ||
      command.includes('हेलो')
    ) {
      await speak('Namaste! Main PC hoon. Bataiye, kya madad chahiye?');
    } else if (
      command.includes('time batao') ||
      command.includes('kitne baje')
    ) {
      await speak(
        'Abhi time hai ' +
        new Date().toLocaleTimeString('en-IN')
      );
    } else if (
      command.includes('date batao') ||
      command.includes('aaj ki date')
    ) {
      await speak(
        'Aaj ki tareekh hai ' +
        new Date().toLocaleDateString('en-IN')
      );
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

    try {
      if (Capacitor.isNativePlatform()) {
        const permission =
          await SpeechRecognition.requestPermissions();

        if (permission.speechRecognition !== 'granted') {
          await speak('Microphone permission allow karein.');
          return;
        }

        await PCService.start();
      }

      activeRef.current = true;
      setListening(true);
      await speak('PC ab sun raha hai.');

      while (activeRef.current) {
        try {
          const result = await SpeechRecognition.start({
            language: 'hi-IN',
            maxResults: 1,
            partialResults: false,
            popup: false
          });

          const words = result.matches?.[0];

          if (words && activeRef.current) {
            await handleWords(words);
          }
        } catch (error) {
          console.log('Listening error:', error);
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
    } catch (error) {
      console.log('Start error:', error);
      activeRef.current = false;
      setListening(false);
      await speak('PC start nahi ho paya. Permission check karein.');
      try {
        await PCService.stop();
      } catch (e) {
        console.log(e);
      }
    }
  };

  const stopListening = async () => {
    activeRef.current = false;
    setListening(false);

    try {
      await SpeechRecognition.stop();
    } catch (error) {
      console.log('Stop error:', error);
    }

    try {
      if (Capacitor.isNativePlatform()) {
        await PCService.stop();
      }
    } catch (error) {
      console.log('Service stop error:', error);
    }
  };

  const toggleListening = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">PC</div>
          <span>PC ASSISTANT</span>
        </div>

        <div className="status">
          <span className={`dot ${online ? 'online' : 'offline'}`} />
          {online ? 'ONLINE' : 'OFFLINE'}
        </div>
      </header>

      <section className="hero">
        <p className="eyebrow">YOUR PERSONAL VOICE ASSISTANT</p>
        <h1>HELLO, I'M <span>PC</span></h1>

        <button
          className={`orb-button ${listening ? 'active' : ''}`}
          onClick={toggleListening}
          aria-label={listening ? 'Stop listening' : 'Start listening'}
        >
          <span className="orb-ring" />
          <span className="ring-two" />
          <span className="orb-core">
            <span className="mic">🎙️</span>
          </span>
        </button>

        <p className="orb-label">
          {listening ? 'PC IS LISTENING' : 'TAP TO START'}
        </p>

        <p className="listen-text">
          {listening
            ? 'Boliye, PC sun raha hai.'
            : 'Button dabakar PC se baat karein.'}
        </p>

        <div className="message">
          {message}
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <span>🎤</span>
          <p>VOICE COMMANDS</p>
        </div>
        <div className="feature-card">
          <span>🌐</span>
          <p>NETWORK STATUS</p>
        </div>
        <div className="feature-card">
          <span>🔊</span>
          <p>VOICE REPLY</p>
        </div>
      </section>

      <footer>PC VOICE ASSISTANT</footer>
    </main>
  );
}
