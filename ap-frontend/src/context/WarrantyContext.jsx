import React, { createContext, useState } from 'react';

export const WarrantyContext = createContext();

export function WarrantyProvider({ children }) {
  const [warranties, setWarranties] = useState([]);
  const [currentWarranty, setCurrentWarranty] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const addWarranty = (warranty) => {
    setWarranties((prev) => [...prev, warranty]);
  };

  const updateWarranty = (warrantyId, updates) => {
    setWarranties((prev) =>
      prev.map((warranty) => (warranty.id === warrantyId ? { ...warranty, ...updates } : warranty))
    );
  };

  const deleteWarranty = (warrantyId) => {
    setWarranties((prev) => prev.filter((warranty) => warranty.id !== warrantyId));
  };

  const value = {
    warranties,
    currentWarranty,
    isLoading,
    setCurrentWarranty,
    setIsLoading,
    addWarranty,
    updateWarranty,
    deleteWarranty,
  };

  return <WarrantyContext.Provider value={value}>{children}</WarrantyContext.Provider>;
}
