import { useState, useEffect, useRef } from 'react';

export default function TypingEffect({ text, speed = 70, className = "" }) {
  const [currentText, setCurrentText] = useState('');
  const indexRef = useRef(0);

  useEffect(() => {
    setCurrentText('');
    indexRef.current = 0;

    const typingInterval = setInterval(() => {
      if (indexRef.current < text.length) {
        setCurrentText(text.slice(0, indexRef.current + 1));
        indexRef.current += 1;
      } else {
        clearInterval(typingInterval);
      }
    }, speed);

    return () => clearInterval(typingInterval);
  }, [text, speed]);

  return (
    <span className={`${className} d-inline-block`} style={{ minHeight: '24px' }}>
      {currentText}
    </span>
  );
}

