import React, { createContext, useState } from 'react';

export const RepairContext = createContext();

export function RepairProvider({ children }) {
  const [repairs, setRepairs] = useState([]);
  const [currentRepair, setCurrentRepair] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const addRepair = (repair) => {
    setRepairs((prev) => [...prev, repair]);
  };

  const updateRepair = (repairId, updates) => {
    setRepairs((prev) =>
      prev.map((repair) => (repair.id === repairId ? { ...repair, ...updates } : repair))
    );
  };

  const deleteRepair = (repairId) => {
    setRepairs((prev) => prev.filter((repair) => repair.id !== repairId));
  };

  const value = {
    repairs,
    currentRepair,
    isLoading,
    setCurrentRepair,
    setIsLoading,
    addRepair,
    updateRepair,
    deleteRepair,
  };

  return <RepairContext.Provider value={value}>{children}</RepairContext.Provider>;
}
