function preloadImage(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => reject(new Error(`Failed to load asset: ${url}`));
    image.src = url;
  });
}

export async function preloadAssets(urls: readonly string[]): Promise<void> {
  if (urls.length === 0) {
    return;
  }

  await Promise.all(urls.map(preloadImage));
}
