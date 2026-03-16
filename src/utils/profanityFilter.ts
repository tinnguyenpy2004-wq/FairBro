// simple profanity filter
const badWords = [
  // English
  "fuck", "shit", "bitch", "asshole", "cunt", "dick", "dicks", "pussy", "nigger", "faggot", "motherfucker", "whore", "slut", "bastard",
  "cock", "blowjob", "tit", "tits", "boobs", "porn", "porno", "sex", "sexy",
  // Vietnamese 
  "địt", "đụ", "cặc", "lồn", "phò", "đĩ", "chó đẻ", "buồi", "dái", "mát dạy", "vãi l", "vcl", "vl",
  "dcm", "đcm", "đkm", "dkm", "địt mẹ", "địt con mẹ", "ditme", "dit", "đit", "dmm", "đmm",
  "vloz", "vãi lồn", "vãi loz", "vãi lol", "vlol",
  "cái lồn", "cái loz", "caulon", "cầu lồn", "củ lồn",
  "ml", "mặt lồn", "mặt lol", "matlon",
  "cmn", "cc", "củ cặc", "con cặc", "cái cặc", "caicac", "concac",
  "đốc tờ", "phò phạch", "bán dâm", "chơi điếm", "chơi phò",
  "súc vật", "suc vat", "occho", "óc chó", "bố lếu bố láo",
  "bú cu", "bú lol", "bú cặc", "liếm l", "liếm lol",
  "hiếp dâm", "thủ dâm", "quay tay"
];

export const hasProfanity = (text: string): boolean => {
  if (!text) return false;
  // normalize text to lower case and remove diacritics for a loose match
  const normalized = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const justLower = text.toLowerCase();

  return badWords.some((word) => {
    // Check if the original lowercased text includes the bad word (preserves VN accents like 'địt')
    if (justLower.includes(word)) return true;
    
    // Check if the normalized text includes the bad word (catches 'dit' when checking for 'dit')
    if (normalized.includes(word)) return true;
    
    return false;
  });
};

export const maskProfanity = (text: string): string => {
  if (!text) return text;
  let result = text;
  
  badWords.forEach((word) => {
    const regex = new RegExp(`(${word})`, 'gi');
    result = result.replace(regex, "***");
  });
  
  return result;
};
