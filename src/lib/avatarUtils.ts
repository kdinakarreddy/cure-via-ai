 // Avatar utility functions for generating animated character avatars based on gender and age
 
 export type Gender = 'male' | 'female' | 'other';
 
 // DiceBear API for generating avatars
 // Using 'adventurer' style which provides friendly animated characters
 export const generateAvatarUrl = (gender: Gender | null, age: number | null): string => {
   const seed = Math.random().toString(36).substring(7);
   const style = 'adventurer';
   
   // Determine avatar characteristics based on gender and age
   let options = '';
   
   if (gender === 'male') {
     options = '&flip=false';
   } else if (gender === 'female') {
     options = '&flip=true';
   }
   
   // Use different background colors based on age groups
   let backgroundColor = 'b6e3f4'; // Default light blue
   if (age !== null) {
     if (age < 18) {
       backgroundColor = 'ffd5dc'; // Pink for young
     } else if (age < 30) {
       backgroundColor = 'c0aede'; // Purple for young adults
     } else if (age < 50) {
       backgroundColor = 'b6e3f4'; // Blue for adults
     } else {
       backgroundColor = 'd1fae5'; // Green for seniors
     }
   }
   
   return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}&backgroundColor=${backgroundColor}${options}`;
 };
 
 export const calculateAgeFromBirthDate = (birthDate: string | null): number | null => {
   if (!birthDate) return null;
   
   const today = new Date();
   const birth = new Date(birthDate);
   let age = today.getFullYear() - birth.getFullYear();
   const monthDiff = today.getMonth() - birth.getMonth();
   
   if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
     age--;
   }
   
   return age > 0 ? age : null;
 };
 
 export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
 export type BloodGroup = typeof BLOOD_GROUPS[number];