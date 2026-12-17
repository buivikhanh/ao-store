import { useContext } from 'react';
import { WarrantyContext } from '../context/WarrantyContext';

export function useWarranty() {
  const context = useContext(WarrantyContext);
  if (!context) {
    throw new Error('useWarranty must be used within WarrantyProvider');
  }
  return context;
}
