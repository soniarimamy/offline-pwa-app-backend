declare module 'compression' {
  import { RequestHandler } from 'express';

  interface CompressionOptions {
    /**
     * The level of zlib compression to apply to responses. A higher level will result in better compression,
     * but will take longer to complete. A lower level will result in less compression, but will be much faster.
     */
    level?: number;

    /**
     * The minimum response size in bytes to compress. Response bodies smaller than this will not be compressed.
     */
    threshold?: number | string;

    /**
     * A function to decide if the response should be compressed or not.
     */
    filter?: (req: any, res: any) => boolean;

    /**
     * The byte threshold for the response body size before compression is considered, defaults to 1kb.
     */
    chunkSize?: number;

    /**
     * The memory level to use for compression, defaults to 8.
     */
    memLevel?: number;

    /**
     * The compression strategy to use, defaults to zlib.constants.Z_DEFAULT_STRATEGY.
     */
    strategy?: number;

    /**
     * Window bits for the compression algorithm, defaults to 15.
     */
    windowBits?: number;
  }

  function compression(options?: CompressionOptions): RequestHandler;

  export = compression;
}
