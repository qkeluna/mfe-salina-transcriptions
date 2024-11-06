import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { getFqdn } from '@/lib/helpers/getFqdn';
import { getInitials } from '@/lib/helpers/getInitials';

interface Props {
  source: {
    url: string;
    website_name: string;
  };
}
const SourceBadge = ({ source }: Props) => {
  return (
    <Badge
      className="rounded-full cursor-pointer hover:bg-[#EBEAE9]"
      variant="outline"
      onClick={() => window.open(source.url, '_blank')}
    >
      <Avatar
        key={`scrape-links${source.website_name}`}
        className="h-4 w-4 !border-0"
      >
        <AvatarImage
          asChild
          src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(source?.url)}`}
        >
          <img
            src={`https://www.google.com/s2/favicons?sz=128&domain=${getFqdn(source?.url)}`}
            alt=""
          />
        </AvatarImage>
        <AvatarFallback className="flex items-center justify-center bg-white w-full border">
          {getInitials(source?.website_name)}
        </AvatarFallback>
      </Avatar>
      <span className="text-xs font-normal mx-1">{source.website_name}</span>
    </Badge>
  );
};

export default SourceBadge;
