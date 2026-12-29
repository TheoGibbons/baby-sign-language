const TONES = ["sky", "butter", "pink", "aqua", "lilac"];

/**
 * The CSS class that colours a sign's picture, chosen by its first letter.
 * Neighbouring letters never share a colour, so the alphabetical lists change
 * colour as you scroll from one letter to the next.
 */
export const signToneClass = (sign) => {
  const letter = (sign?.name ?? "").trim().toLowerCase().charCodeAt(0) - 97;
  const index = letter >= 0 && letter < 26 ? letter % TONES.length : 0;

  return `tone-${TONES[index]}`;
};

export const longestWordLength = (name) =>
  Math.max(1, ...(name ?? "").split(/[\s-]+/).map((word) => word.length));
