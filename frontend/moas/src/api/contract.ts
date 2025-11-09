// src/api/contract.ts

import apiClient from './axios';
import type { Contract } from '@/types/contract';

/**
 * 계약서 상세 조회
 */
export const getContractById = async (contractId: number): Promise<Contract> => {
  const response = await apiClient.get<Contract>(`/contracts/${contractId}`);
  return response.data;
};
