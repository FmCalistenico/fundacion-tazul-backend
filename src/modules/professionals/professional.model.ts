export interface Professional {
  id?: number;
  full_name: string;
  email: string;
  phone?: string;
  profile_image?: string;
  bio?: string;
  elo_rating?: number;
  fide_id?: string;
  profile_type: 'player' | 'referee' | 'instructor' | 'hybrid';
  modalities: string[]; // ['virtual', 'presencial', 'hibrida']
  hourly_rate?: number;
  is_verified: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProfessionalCreateDTO {
  full_name: string;
  email: string;
  phone?: string;
  bio?: string;
  elo_rating?: number;
  fide_id?: string;
  profile_type: 'player' | 'referee' | 'instructor' | 'hybrid';
  modalities: string[];
  hourly_rate?: number;
}

export interface ProfessionalUpdateDTO extends Partial<ProfessionalCreateDTO> {
  is_verified?: boolean;
  is_active?: boolean;
}
