import { useState, useEffect } from 'react';

export const usePageTransition = () => {
  const [direction, setDirection] = useState(() => {
    // Initialize dengan nilai dari localStorage untuk mencegah blink
    const savedDirection = localStorage.getItem('pageTransitionDirection');
    return savedDirection || 'right';
  });

  useEffect(() => {
    const savedDirection = localStorage.getItem('pageTransitionDirection');
    if (savedDirection) {
      setDirection(savedDirection);
      // Clear setelah digunakan dengan delay untuk mencegah blink
      setTimeout(() => {
        localStorage.removeItem('pageTransitionDirection');
      }, 100);
    }
  }, []);

  const setPageDirection = (newDirection) => {
    setDirection(newDirection);
    localStorage.setItem('pageTransitionDirection', newDirection);
  };

  return { direction, setPageDirection };
};
