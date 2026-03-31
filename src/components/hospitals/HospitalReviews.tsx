import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, MessageSquare, User, Calendar, ThumbsUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReviewFormDialog } from './ReviewFormDialog';

interface Review {
  id: string;
  hospital_id: string;
  user_id: string | null;
  rating: number;
  reviewer_name: string;
  review_text: string | null;
  review_source: string;
  relative_time_description: string | null;
  profile_photo_url: string | null;
  created_at: string;
}

interface HospitalReviewsProps {
  hospitalId: string;
  hospitalName: string;
}

export const HospitalReviews = ({ hospitalId, hospitalName }: HospitalReviewsProps) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [userReview, setUserReview] = useState<Review | null>(null);

  useEffect(() => {
    fetchReviews();
  }, [hospitalId]);

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('hospital_reviews')
        .select('*')
        .eq('hospital_id', hospitalId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      if (data) {
        setReviews(data);
        // Check if user already has a review
        if (user) {
          const existingReview = data.find(r => r.user_id === user.id);
          setUserReview(existingReview || null);
        }
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-muted-foreground/30'
            }`}
          />
        ))}
      </div>
    );
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviews.filter(r => r.rating === rating).length,
    percentage: reviews.length > 0 
      ? (reviews.filter(r => r.rating === rating).length / reviews.length) * 100 
      : 0
  }));

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Reviews Summary */}
      <div className="flex flex-col md:flex-row gap-6 p-4 bg-muted/30 rounded-lg">
        <div className="text-center md:text-left">
          <div className="text-4xl font-bold text-primary">{averageRating || '—'}</div>
          <div className="mt-1">{renderStars(parseFloat(averageRating || '0'))}</div>
          <p className="text-sm text-muted-foreground mt-1">
            {reviews.length} review{reviews.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="flex-1 space-y-1">
          {ratingDistribution.map(({ rating, count, percentage }) => (
            <div key={rating} className="flex items-center gap-2 text-sm">
              <span className="w-3">{rating}</span>
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-400 rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-8 text-muted-foreground text-right">{count}</span>
            </div>
          ))}
        </div>
      </div>


      {/* Reviews List */}
      <AnimatePresence>
        {reviews.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No reviews yet. Be the first to share your experience!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`${review.user_id === user?.id ? 'border-primary/50 bg-primary/5' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        {review.profile_photo_url ? (
                          <img 
                            src={review.profile_photo_url} 
                            alt={review.reviewer_name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <User className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{review.reviewer_name}</span>
                            {review.user_id === user?.id && (
                              <Badge variant="outline" className="text-xs">Your Review</Badge>
                            )}
                            <Badge variant="secondary" className="text-xs capitalize">
                              {review.review_source}
                            </Badge>
                          </div>
                          {renderStars(review.rating)}
                        </div>
                        
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <Calendar className="w-3 h-3" />
                          {review.relative_time_description || new Date(review.created_at).toLocaleDateString()}
                        </div>
                        
                        {review.review_text && (
                          <p className="mt-3 text-sm leading-relaxed">{review.review_text}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Review Form Dialog */}
      <ReviewFormDialog
        open={showReviewDialog}
        onOpenChange={setShowReviewDialog}
        hospitalId={hospitalId}
        hospitalName={hospitalName}
        existingReview={userReview}
        onReviewSubmitted={fetchReviews}
      />
    </div>
  );
};
