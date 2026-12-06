
export type TheatreApprovalStatus = 'pending' | 'approved' | 'rejected'

export interface Theatre {
  id: string
  name: string
  slug: string
  theatre_code: string
  address: string | null
  city: string | null
  locality: string | null
  contact_number: string | null
  support_email: string | null
  about: string | null
  amenities: string[] | null
  approval_status: TheatreApprovalStatus
  created_by: string
  created_at: string | null
  updated_at: string | null
  approved_by: string | null
  approved_at: string | null
  rejection_reason: string | null
  reviewed_at: string | null
}

export interface TheatreScenePosition {
  x: number
  y: number
  z: number
  rotation: number
  variation: number
}

export interface TheatreProfile {
  id: string
  full_name: string | null
  avatar_url: string | null
}
