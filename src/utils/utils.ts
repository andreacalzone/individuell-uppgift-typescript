// src/utils/utils.ts
export const getTimeAgo = (creationDate: string): string => {
  const created = new Date(creationDate);
  const now = new Date();
  const diffInMs = now.getTime() - created.getTime();
  
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  
  if (diffInMinutes < 1) {
    return "just nu";
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} min sedan`;
  } else if (diffInHours < 24) {
    return `${diffInHours} tim sedan`;
  } else {
    return `${diffInDays} dagar sedan`;
  }
};