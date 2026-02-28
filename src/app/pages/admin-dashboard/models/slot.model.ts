export interface Slot {
  id: number;
  level: number;
  name: string;
  base_price_usd: string; // en string car la valeur est envoyée ainsi par l’API
  image_url: string | null;
  is_active: boolean;
  is_sellable: boolean;
  created_at: string; // format ISO
  updated_at: string; // format ISO
}

export interface SlotResponse {
  success: boolean;
  message: string;
  data: Slot[];
}
