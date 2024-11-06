import { IVid } from '@/lib/typings/ILinkUpload';

export const removeLink = (set: any, get: any, link: string) => {
  const { links } = get();

  const filtered = links?.filter(
    (linkItem: IVid) => linkItem.blobLink !== link,
  );

  set(() => ({ links: filtered }));
};
