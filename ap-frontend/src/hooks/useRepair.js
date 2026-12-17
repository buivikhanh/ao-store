import { useContext } from 'react';
import { RepairContext } from '../context/RepairContext';

export function useRepair() {
  const context = useContext(RepairContext);
  if (!context) {
    throw new Error('useRepair must be used within RepairProvider');
  }
  return context;
}
