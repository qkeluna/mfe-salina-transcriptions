import { hasLink } from '@/lib/helpers/hasLink';
import { it, describe, expect } from 'vitest';

describe('hasLink', () => {
  it('determines if a string has a url that is supported by salina dlp', () => {
    // link only
    expect(
      hasLink('https://www.youtube.com/watch?v=7f-71kYhK00'),
    ).toStrictEqual({
      hasLink: true,
      text: 'https://www.youtube.com/watch?v=7f-71kYhK00',
      url: 'https://www.youtube.com/watch?v=7f-71kYhK00',
    });

    // link with text
    expect(
      hasLink('summarize this? https://www.youtube.com/watch?v=7f-71kYhK00'),
    ).toStrictEqual({
      hasLink: true,
      text: 'summarize this? https://www.youtube.com/watch?v=7f-71kYhK00',
      url: 'https://www.youtube.com/watch?v=7f-71kYhK00',
    });

    // text only
    expect(hasLink('who is manny pacquiao')).toStrictEqual({
      hasLink: false,
      text: 'who is manny pacquiao',
      url: null,
    });

    // yt shorts
    expect(hasLink('https://www.youtube.com/shorts/7OcWs7cQoXA')).toStrictEqual(
      {
        hasLink: true,
        text: 'https://www.youtube.com/shorts/7OcWs7cQoXA',
        url: 'https://www.youtube.com/shorts/7OcWs7cQoXA',
      },
    );

    // yt music
    expect(
      hasLink('https://music.youtube.com/watch?v=Vk5-c_v4gMU'),
    ).toStrictEqual({
      hasLink: true,
      text: 'https://music.youtube.com/watch?v=Vk5-c_v4gMU',
      url: 'https://music.youtube.com/watch?v=Vk5-c_v4gMU',
    });

    // mixcloud
    expect(
      hasLink(
        'https://www.mixcloud.com/hopestradio/171223-anima-with-la-mais%C3%B2n',
      ),
    ).toStrictEqual({
      hasLink: true,
      text: 'https://www.mixcloud.com/hopestradio/171223-anima-with-la-mais%C3%B2n',
      url: 'https://www.mixcloud.com/hopestradio/171223-anima-with-la-mais%C3%B2n',
    });

    // soundcloud
    expect(
      hasLink(
        'https://soundcloud.com/lady-i-1/may-tama-ka-demo summarize this song may tama ka',
      ),
    ).toStrictEqual({
      hasLink: true,
      text: 'https://soundcloud.com/lady-i-1/may-tama-ka-demo summarize this song may tama ka',
      url: 'https://soundcloud.com/lady-i-1/may-tama-ka-demo',
    });

    // if it has a url but not supported by dlp
    expect(
      hasLink(
        'https://www.facebook.com/watch?v=1868550523620049 who is kamangyan',
      ),
    ).toStrictEqual({
      hasLink: false,
      text: 'https://www.facebook.com/watch?v=1868550523620049 who is kamangyan',
      url: null,
    });
  });
});
