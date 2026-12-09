declare module "sharp" {
  export default function sharp(
    input: Buffer,
    options?: { limitInputPixels?: number }
  ): { metadata(): Promise<{ format?: string }> };
}
