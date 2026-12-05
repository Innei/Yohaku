import type { ImageClickPayload } from '@haklex/rich-compose'

import type { ImagePreviewSource, OpenImagePayload } from '../host'

export function openImagePayloadOf(
  { current, images, index }: Pick<ImageClickPayload, 'images' | 'index'> & {
    current: Pick<ImageClickPayload['current'], 'src'>
  },
  source?: ImagePreviewSource,
): OpenImagePayload {
  return {
    images: images.map((image) => image.src),
    items: images.map(({ src, alt, caption, width, height }) => ({
      src,
      alt,
      caption,
      width,
      height,
    })),
    index,
    source,
    src: current.src,
  }
}
