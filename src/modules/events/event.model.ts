export interface Event {
  id?: number;
  title: string;
  slug?: string;
  description?: string;
  event_date: string; // YYYY-MM-DD
  event_time?: string; // HH:MM:SS
  location?: string;
  event_type: 'tournament' | 'workshop' | 'exhibition' | 'social' | 'training';
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

  // Impacto social
  participants_count: number;
  impact_summary?: string;
  beneficiaries_description?: string;
  scholarships_granted: number;

  // Multimedia
  main_image?: string;
  gallery_images?: string[];

  // Patrocinio
  is_sponsored: boolean;
  sponsor_acknowledgment?: string;

  // Meta
  is_published: boolean;
  is_featured: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;

  // Metadata adicional
  registration_link?: string;
  entry_fee?: number;
  max_participants?: number;
}

export interface EventSponsor {
  id?: number;
  event_id: number;
  sponsor_name: string;
  sponsor_logo?: string;
  sponsor_website?: string;
  contribution_amount?: number;
  contribution_type: 'monetary' | 'in-kind' | 'services';
  visibility_level: 'platinum' | 'gold' | 'silver' | 'bronze';
  created_at?: string;
}

export interface EventCreateDTO {
  title: string;
  slug?: string;
  description?: string;
  event_date: string;
  event_time?: string;
  location?: string;
  event_type: 'tournament' | 'workshop' | 'exhibition' | 'social' | 'training';
  status?: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  participants_count?: number;
  impact_summary?: string;
  beneficiaries_description?: string;
  scholarships_granted?: number;
  registration_link?: string;
  entry_fee?: number;
  max_participants?: number;
}

export interface EventUpdateDTO extends Partial<EventCreateDTO> {
  is_published?: boolean;
  is_featured?: boolean;
  is_active?: boolean;
}

export interface ImpactStats {
  total_events: number;
  total_participants: number;
  total_scholarships: number;
  upcoming_events: number;
  completed_events: number;
}
