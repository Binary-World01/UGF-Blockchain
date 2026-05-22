import { useState, useEffect } from 'react';

export function TypewriterText({ words, delay = 2000, typingSpeed = 100, deletingSpeed = 50 }) {
  const [text, setText] = useState('');
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timeout;
    const currentWord = words[wordIndex] || '';

    if (isDeleting) {
      if (text === '') {
        timeout = setTimeout(() => {
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % words.length);
        }, 10);
      } else {
        timeout = setTimeout(() => {
          setText(text.slice(0, -1));
        }, deletingSpeed);
      }
    } else {
      if (text === currentWord) {
        timeout = setTimeout(() => {
          setIsDeleting(true);
        }, delay);
      } else {
        timeout = setTimeout(() => {
          setText(currentWord.slice(0, text.length + 1));
        }, typingSpeed);
      }
    }

    return () => clearTimeout(timeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, isDeleting, wordIndex, delay, typingSpeed, deletingSpeed]);

  return (
    <span className="typewriter-container">
      <span className="typewriter-text">{text}</span>
      <span className="typewriter-cursor" />
    </span>
  );
}
