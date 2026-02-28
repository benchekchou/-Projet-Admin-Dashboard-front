export interface Pack {
  id: number;
  name: string;
  description: string | null;
  price_usd: number;
  image_url: string;
  is_active: boolean;
  limited_quantity: number | null;
  bonus_threshold: boolean;
  created_at: string; // ISO datetime
  updated_at: string; // ISO datetime
  type: string;
  price_eth: string;
  pack_contents?: PackContent[];
}

export interface PackPostData {
  id: number;
  name: string;
  description: string;
  price_usd: number;
  price_eth: string;
  type: 'bronze' | 'silver' | 'gold';
  image_url: string;
  is_active: boolean;
}

export interface PackPostRequest {
  message: string;
  data: PackPostData;
}

export interface PackResponse {
  message: string;
  data: Pack[];
}

export interface Slot {
  id: number;
  packId: number;
  type: 'N1' | 'N2' | 'N3';
  boost: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePackRequest {
  name: string;
  description: string | null;
  price_usd: number;
  image_url: string;
  type: string;
  is_active: boolean;
  limited_quantity?: number | null;
  bonus_threshold?: boolean;
}

export type AddPackRequest = Partial<CreatePackRequest>;

export interface CreateSlotRequest {
  packId: number;
  type: 'N1' | 'N2' | 'N3';
  boost: number;
}

export interface CreatePackContentRequest {
  packId: number;
  slotId: number;
  nftId?: number;
  boostId?: number;
  quantity: number;
}

export interface PackContentRequest {
  pack_id: number;
  item_type: 'slot' | 'boost' | 'nft';
  item_ref: number;
  quantity: number;
}

export interface PackContent {
  id: number;
  pack_id: number;
  item_type: 'slot' | 'boost' | 'nft';
  item_ref: number;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export type AddPackContentRequest = Partial<{
  pack_id: number;
  item_type: 'slot' | 'boost' | 'nft' | 'bonus';
  item_ref: number;
  quantity: number;
}>;

export interface UpdatePackContentRequest {
  nftId?: number;
  boostId?: number;
  quantity?: number;
}
