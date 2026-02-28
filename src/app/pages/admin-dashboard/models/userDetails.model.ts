export interface UserDetailResponse {
  success?: boolean;
  succes?: boolean;
  allDetailUser: UserDetail;
}

export interface UserDetail {
  id: string;
  email: string;
  emailVerifiedAt: string;       // ISO datetime
  displayName: string;
  country: string;
  isBlock: boolean;
  createdAt: string;
  updatedAt: string;
  last_processus_bonus: string | null;
  wallet: Wallet[];
  pack_purchases: PackPurchase[];
  user_slots: UserSlot[];
  user_rewards: UserReward[];
  nfts: NFT[];
}

// ---------------- Wallet ----------------
export interface Wallet {
  id: string;
  address: string;
  userId: string;
  isPrimary: boolean;
  createdAt: string;
}

// ---------------- Pack Purchases ----------------
export interface PackPurchase {
  id: number;
  user_id: string;
  pack_id: number;
  quantity: number;
  total_usd: string;
  tx_hash: string;
  purchased_at: string;
  updated_at: string;
  used_in_rewards: number;
  packs?: Pack | null;
}

export interface Pack {
  id: number;
  name: string;
  description: string | null;
  price_usd: string;
  image_url: string;
  is_active: boolean;
  limited_quantity: number | null;
  bonus_threshold: boolean;
  created_at: string;
  updated_at: string;
  type: string;
  pack_contents: PackContent[];
}

export interface PackContent {
  id: number;
  pack_id: number;
  item_type: string;
  item_ref: number;
  quantity: number;
  created_at: string;
  updated_at: string;
}

// ---------------- User Slots ----------------
export interface UserSlot {
  id: number;
  user_id: string;
  slot_type_id: number;
  status: string;
  bound_nft_id: number | null;
  source_purchase_id: number | null;
  source_ordre_id: string | null;
  idempotency_key: string | null;
  acquired_at: string;
  updated_at: string;
  order: Order;
}

export interface Order {
  id: string;
  buyerWallet: string;
  priceEth: string;
  txHash: string;
  itemType: string;
  itemRef: number;
  tokenId: string;
  rarity: string | null;
  status: string;
  createdAt: string;
}

// ---------------- User Rewards ----------------
export interface UserReward {
  id: number;
  user_id: string;
  reward_type: string;
  reward_value: string;
  claimed: boolean;
  generated_at: string;
  updated_at: string;
}

// ---------------- NFTs ----------------
export interface NFT {
  id: number;
  contract: string;
  chainId: number;
  tokenId: string;
  ownerWallet: string;
  rarity: string;
  level: number;
  metadataUri: string;
  lastSeenBlock: number;
  lastTxHash: string | null;
  createdAt: string;
  updatedAt: string;
}
