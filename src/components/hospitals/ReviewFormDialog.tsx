import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Star, Heart, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';
import { cn } from '@/lib/utils';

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

interface ReviewFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hospitalId: string;
  hospitalName: string;
  existingReview: Review | null;
  onReviewSubmitted: () => void;
}

const reviewSchema = z.object({
  reviewerName: z.string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  reviewText: z.string()
    .trim()
    .min(10, 'Review must be at least 10 characters')
    .max(1000, 'Review must be less than 1000 characters'),
  rating: z.number()
    .min(1, 'Please select a rating')
    .max(5, 'Rating must be between 1 and 5'),
});

export const ReviewFormDialog = ({
  open,
  onOpenChange,
  hospitalId,
  hospitalName,
  existingReview,
  onReviewSubmitted,
}: ReviewFormDialogProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Sync form state when dialog opens or existingReview changes
  useEffect(() => {
    if (open) {
      setRating(existingReview?.rating || 0);
      setReviewerName(existingReview?.reviewer_name || '');
      setReviewText(existingReview?.review_text || '');
      setErrors({});
    }
  }, [open, existingReview]);

  const handleSubmit = async () => {
    if (!user) {
      toast({
        title: 'Please sign in',
        description: 'You need to be signed in to submit a review.',
        variant: 'destructive',
      });
      return;
    }

    // Validate inputs
    const result = reviewSchema.safeParse({ reviewerName, reviewText, rating });
    
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach(err => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      if (existingReview) {
        // Update existing review
        const { error } = await supabase
          .from('hospital_reviews')
          .update({
            rating,
            reviewer_name: reviewerName.trim(),
            review_text: reviewText.trim(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingReview.id)
          .eq('user_id', user.id);

        if (error) throw error;

        toast({
          title: 'Review updated',
          description: 'Your review has been updated successfully.',
        });
      } else {
        // Create new review
        const { error } = await supabase
          .from('hospital_reviews')
          .insert({
            hospital_id: hospitalId,
            user_id: user.id,
            rating,
            reviewer_name: reviewerName.trim(),
            review_text: reviewText.trim(),
            review_source: 'user',
            relative_time_description: 'Just now',
          });

        if (error) throw error;

        toast({
          title: 'Review submitted',
          description: 'Thank you for sharing your experience!',
        });
      }

      onReviewSubmitted();
      onOpenChange(false);
      
      // Reset form if not editing
      if (!existingReview) {
        setRating(0);
        setReviewerName('');
        setReviewText('');
      }
    } catch (error: any) {
      console.error('Error submitting review:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit review. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!existingReview || !user) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('hospital_reviews')
        .delete()
        .eq('id', existingReview.id)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: 'Review deleted',
        description: 'Your review has been removed.',
      });

      onReviewSubmitted();
      onOpenChange(false);
      setRating(0);
      setReviewerName('');
      setReviewText('');
    } catch (error: any) {
      console.error('Error deleting review:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete review. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} modal={true}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay 
          className="fixed inset-0 z-[100] bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        />
        <DialogPrimitive.Content
          className={cn(
            "fixed left-[50%] top-[50%] z-[100] grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg"
          )}
        >
          <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
          <DialogHeader>
            <DialogTitle>
              {existingReview ? 'Edit Your Review' : 'Write a Review'}
            </DialogTitle>
            <DialogDescription>
              Share your experience at {hospitalName}
            </DialogDescription>
          </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Star Rating */}
          <div className="space-y-2">
            <Label>Your Rating *</Label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1 transition-transform hover:scale-110"
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= (hoveredRating || rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground/30'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm text-muted-foreground">
                {rating > 0 && (
                  <>
                    {rating === 1 && 'Poor'}
                    {rating === 2 && 'Fair'}
                    {rating === 3 && 'Good'}
                    {rating === 4 && 'Very Good'}
                    {rating === 5 && 'Excellent'}
                  </>
                )}
              </span>
            </div>
            {errors.rating && (
              <p className="text-sm text-destructive">{errors.rating}</p>
            )}
          </div>

          {/* Reviewer Name */}
          <div className="space-y-2">
            <Label htmlFor="reviewerName">Your Name *</Label>
            <Input
              id="reviewerName"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="Enter your name"
              maxLength={100}
            />
            {errors.reviewerName && (
              <p className="text-sm text-destructive">{errors.reviewerName}</p>
            )}
          </div>

          {/* Review Text */}
          <div className="space-y-2">
            <Label htmlFor="reviewText">Your Review *</Label>
            <Textarea
              id="reviewText"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your experience with this hospital. What was good? What could be improved?"
              className="min-h-[120px]"
              maxLength={1000}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              {errors.reviewText ? (
                <p className="text-destructive">{errors.reviewText}</p>
              ) : (
                <span>Minimum 10 characters</span>
              )}
              <span>{reviewText.length}/1000</span>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {existingReview && (
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
              className="sm:mr-auto"
            >
              Delete Review
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || rating === 0}
          >
            {isSubmitting && <Heart className="w-4 h-4 mr-2 text-destructive fill-destructive animate-heartbeat" />}
            {existingReview ? 'Update Review' : 'Submit Review'}
          </Button>
        </DialogFooter>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </Dialog>
  );
};
