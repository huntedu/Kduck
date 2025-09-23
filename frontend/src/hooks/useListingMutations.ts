// src/hooks/useListingMutations.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createListing } from '@/api/listing';
import type { CreateListingRequest, CreateListingResponse } from '@/api/listing/types';


export function useCreateListing(userId?: number) {
  const qc = useQueryClient();
  return useMutation<CreateListingResponse, Error, CreateListingRequest>({
    mutationFn: createListing,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['me'] });
      if (userId) qc.invalidateQueries({ queryKey: ['my-nfts', userId] });
    },
  });
}
