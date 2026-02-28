import { User } from './user.model';

export interface Reward {
  id: number;
  user_id?: string;
  reward_type: string;
  reward_value: string;
  claimed: boolean;
  generated_at: string;
  updated_at?: string;
  user?: User;
}
