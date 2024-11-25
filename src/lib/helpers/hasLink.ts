/**
 * Checks if the given text contains a link to supported media platforms.
 * Returns an object with the found URL, the original text, and a boolean indicating the presence of a link.
 *
 * @param {string} text - The text to search for links.
 * @returns {Object} An object containing the URL, original text, and a boolean hasLink.
 */
export const hasLink = (text: string) => {
  const pattern =
    /(https?:\/\/(?:www\.)?(?:youtube\.com\/(?:.*(?:\?|\\&)v=|shorts\/)|youtu\.be\/)([\w-]+)|(https?:\/\/(?:www\.)?mixcloud\.com\/\S+)|(https?:\/\/(?:www\.)?soundcloud\.com\/\S+)|(https?:\/\/(?:www\.)?music\.youtube\.com\/\S+))/;

  const match = text.match(pattern);

  return {
    url: match ? match[0] : null,
    text,
    hasLink: !!match,
  };
};

/**
 * Determines if a link to specific platforms is on hold based on the provided text.
 * Returns a boolean indicating whether a matching link is found.
 *
 * @param {string} text - The text to search for links.
 * @returns {boolean} True if a link is found, otherwise false.
 */
export const isDLPLinkOnHold = (text: string) => {
  const pattern =
    /(https?:\/\/(?:www\.)?facebook\.com\/\S+)|(https?:\/\/(?:www\.)?bbc\.co\.uk\/\S+)|(https?:\/\/(?:www\.)?tunein\.com\/\S+)|(https?:\/\/(?:www\.)?twitch\.tv\/\S+)/;
  const match = text.match(pattern);

  return !!match;
};
