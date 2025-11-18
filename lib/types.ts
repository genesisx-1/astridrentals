export interface Profile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  phone?: string
  bio?: string
  stripe_customer_id?: string
  stripe_account_id?: string
  created_at: string
  updated_at: string
}

export interface Book {
  id: string
  owner_id: string
  title: string
  author: string
  description?: string
  isbn?: string
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor'
  category?: string
  daily_rate: number
  deposit_amount: number
  images: string[]
  available: boolean
  location?: string
  latitude?: number
  longitude?: number
  created_at: string
  updated_at: string
  owner?: Profile
  average_rating?: number
  total_reviews?: number
}

export interface Rental {
  id: string
  book_id: string
  renter_id: string
  owner_id: string
  start_date: string
  end_date: string
  total_amount: number
  deposit_amount: number
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'
  stripe_payment_intent_id?: string
  stripe_transfer_id?: string
  created_at: string
  updated_at: string
  book?: Book
  renter?: Profile
  owner?: Profile
}

export interface Review {
  id: string
  rental_id: string
  reviewer_id: string
  reviewee_id: string
  book_id: string
  rating: number
  comment?: string
  created_at: string
  reviewer?: Profile
  book?: Book
}

export interface Message {
  id: string
  rental_id?: string
  sender_id: string
  recipient_id: string
  content: string
  read: boolean
  created_at: string
  sender?: Profile
  recipient?: Profile
}

export interface BookSearchParams {
  query?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  condition?: string
  location?: string
}
