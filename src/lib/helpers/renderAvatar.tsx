import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from './getInitials';

/* eslint-disable no-useless-escape */
export const getFqdn = (url: string) => {
  const regex = /^(?:https?:\/\/)?(?:www\.)?([^\/]+)/i;

  const match = url.match(regex);
  const fqdn = match ? match[1] : null;

  return fqdn;
};

/**
 * Get the image URL from the server.
 * @param {string} url - The URL to get the image from.
 * @param {string} token - The token to use for the request.
 * @returns {string} - The image URL.
 */
export const getImageUrl = (url: string, token: string): string => {
  if (!url || url === '') return '';

  const imageUrl = `${window.location.origin}/resources/u/r/load/?url=${encodeURIComponent(url)}&token=${token}`;

  return imageUrl;
};

/**
 * Renders an avatar component with a favicon image and initials fallback.
 * Generates the favicon URL based on the provided domain and displays it.
 *
 * @param {string} url - The URL of the website to fetch the favicon from.
 * @param {string} website_name - The name of the website used for the initials fallback.
 * @param {string} access_token - The access token for the favicon URL.
 * @returns {JSX.Element} The avatar component with the favicon and initials.
 */
export const renderAvatar = (
  url: string,
  website_name: string,
  access_token: string,
) => {
  const baseUrl = `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${getFqdn(url)}&size=128`;

  return (
    <Avatar
      key={`scrape-links-${website_name}-${url}`}
      className="h-4 w-4 !border-0"
    >
      <AvatarImage asChild src={getImageUrl(baseUrl, access_token)}>
        <img
          src={getImageUrl(baseUrl, access_token)}
          alt={`${website_name} favicon`}
        />
      </AvatarImage>
      <AvatarFallback className="flex w-full items-center justify-center border bg-background-main">
        {getInitials(website_name || '')}
      </AvatarFallback>
    </Avatar>
  );
};
