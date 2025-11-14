import React from 'react';
import { assets } from '../assets/assets';
import { motion } from 'framer-motion';

const ReviewList = ({ reviews }) => {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="p-4 border border-borderColor rounded-lg bg-white dark:bg-slate-800">
        <p className="text-center text-gray-500">No reviews yet. Be the first to review!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review, index) => (
        <motion.div 
          key={review._id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.4 }}
          className="p-4 border border-borderColor rounded-lg bg-white dark:bg-slate-800"
        >
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <img 
                src={review.user.profilePic || assets.user_icon} 
                alt={review.user.name} 
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <h4 className="font-medium">{review.user.name}</h4>
                <p className="text-xs text-gray-500">
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <img 
                  key={star}
                  src={star <= review.rating ? assets.star_filled : assets.star_outline} 
                  alt="Star" 
                  className="w-4 h-4"
                />
              ))}
            </div>
          </div>
          <p className="mt-3 text-gray-600 dark:text-gray-300">{review.comment}</p>
          
          {review.images && review.images.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {review.images.map((image, i) => (
                <img 
                  key={i}
                  src={image} 
                  alt={`Review image ${i+1}`} 
                  className="w-20 h-20 object-cover rounded"
                />
              ))}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default ReviewList;