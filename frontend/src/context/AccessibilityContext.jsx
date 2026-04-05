import React, { createContext, useContext, useState, useEffect } from 'react';

const AccessibilityContext = createContext();

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

export const AccessibilityProvider = ({ children }) => {
  const [fontSize, setFontSize] = useState(() => {
    return localStorage.getItem('accessibility-font-size') || 'normal';
  });
  const [isColorBlind, setIsColorBlind] = useState(() => {
    return localStorage.getItem('accessibility-color-blind') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('accessibility-font-size', fontSize);
    const root = document.documentElement;
    root.classList.remove('font-size-normal', 'font-size-large', 'font-size-xlarge');
    root.classList.add(`font-size-${fontSize}`);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('accessibility-color-blind', isColorBlind);
    const root = document.documentElement;
    if (isColorBlind) {
      root.classList.add('daltonico');
    } else {
      root.classList.remove('daltonico');
    }
  }, [isColorBlind]);

  const toggleFontSize = () => {
    const sizes = ['normal', 'large', 'xlarge'];
    const currentIndex = sizes.indexOf(fontSize);
    const nextIndex = (currentIndex + 1) % sizes.length;
    setFontSize(sizes[nextIndex]);
  };

  const toggleColorBlind = () => {
    setIsColorBlind(!isColorBlind);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        fontSize,
        isColorBlind,
        setFontSize,
        toggleFontSize,
        toggleColorBlind,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};
