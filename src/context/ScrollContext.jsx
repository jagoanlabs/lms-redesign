import React, { createContext, useState } from 'react';

const ScrollContext = createContext({
  showScrollToTop: true,
  setShowScrollToTop: () => {}
});

export const ScrollProvider = ({ children }) => {
  const [showScrollToTop, setShowScrollToTop] = useState(false);

  return (
    <ScrollContext.Provider value={{ showScrollToTop, setShowScrollToTop }}>
      {children}
    </ScrollContext.Provider>
  );
};

export { ScrollContext };
