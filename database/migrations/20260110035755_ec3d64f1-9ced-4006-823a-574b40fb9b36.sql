-- Create hospital_reviews table to cache Google reviews and store user reviews
CREATE TABLE public.hospital_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  review_source TEXT NOT NULL DEFAULT 'user', -- 'google' or 'user'
  google_review_id TEXT, -- For deduplication of Google reviews
  profile_photo_url TEXT,
  relative_time_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(hospital_id, google_review_id)
);

-- Enable RLS
ALTER TABLE public.hospital_reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can view reviews
CREATE POLICY "Anyone can view hospital reviews"
  ON public.hospital_reviews
  FOR SELECT
  USING (true);

-- Authenticated users can create their own reviews
CREATE POLICY "Authenticated users can create reviews"
  ON public.hospital_reviews
  FOR INSERT
  WITH CHECK (auth.uid() = user_id AND review_source = 'user');

-- Users can update their own reviews
CREATE POLICY "Users can update their own reviews"
  ON public.hospital_reviews
  FOR UPDATE
  USING (auth.uid() = user_id AND review_source = 'user');

-- Users can delete their own reviews
CREATE POLICY "Users can delete their own reviews"
  ON public.hospital_reviews
  FOR DELETE
  USING (auth.uid() = user_id AND review_source = 'user');

-- Create index for faster lookups
CREATE INDEX idx_hospital_reviews_hospital_id ON public.hospital_reviews(hospital_id);
CREATE INDEX idx_hospital_reviews_rating ON public.hospital_reviews(rating);

-- Add trigger for updated_at
CREATE TRIGGER update_hospital_reviews_updated_at
  BEFORE UPDATE ON public.hospital_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();