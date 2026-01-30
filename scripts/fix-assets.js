const Jimp = require('jimp-compact');
const path = require('path');

async function processImages() {
  const assetsDir = path.join(__dirname, '../assets');
  const sourceFile = path.join(assetsDir, 'logo_hd.png');
  const iconOut = path.join(assetsDir, 'adaptive-icon.png');
  const splashOut = path.join(assetsDir, 'splash-icon.png');

  try {
    console.log('Reading source image:', sourceFile);
    const image = await Jimp.read(sourceFile);
    
    // 1. Fix Adaptive Icon (Add padding to avoid clipping)
    // Android masks are circular/squircle. Content should be within ~66% of the center.
    // We create a new 1024x1024 transparent canvas and place the resized logo in center.
    const iconSize = 1024;
    const iconScale = 0.65; // Scale to 65% size
    const logoSize = Math.floor(iconSize * iconScale);
    const offset = Math.floor((iconSize - logoSize) / 2);

    const iconCanvas = new Jimp(iconSize, iconSize, 0x00000000); // Transparent 
    // Clone original and resize
    const logoForIcon = image.clone().resize(logoSize, logoSize);
    
    iconCanvas.composite(logoForIcon, offset, offset);
    await iconCanvas.writeAsync(iconOut);
    console.log('Generated adaptive-icon.png (with padding)');

    // 2. Fix Splash Screen (Maximize size)
    // We want the logo to be big. 
    // If the original logo has built-in padding, we should crop it first (autocrop).
    const splashSize = 1024;
    
    // Clone and autocrop to remove any existing transparent whitespace
    const logoForSplash = image.clone().autocrop(); 
    
    // Now resize to fill most of the splash canvas (e.g., 85-90% width)
    const splashScale = 0.5; // Use 50% relative to screen roughly, or just fit containment.
    // Expo splash resizeMode='contain' will fit the image to screen width. 
    // If image has no padding, it will be full width.
    // So writing the autocropped image directly (or resized to square) is best.
    
    // Let's make a square canvas but fill it with the logo as much as possible.
    // If we just save the autocropped image, it might not be square, which is fine for splash but better if we control the aspect.
    // Let's keep it simple: Make a 1024x1024 canvas and fit the logo to ~90% of it.
    
    const splashCanvas = new Jimp(splashSize, splashSize, 0x00000000); // Transparent (Background comes from app.json)
    const bestFit = Math.floor(splashSize * 0.9); // 90%
    logoForSplash.contain(bestFit, bestFit); // Scale to fit
    
    const splashOffset = Math.floor((splashSize - bestFit) / 2); // Actually contain() centers it if we pass mode?
    // Jimp 'contain' method aligns center by default if I recall, but let's just composite carefully.
    // Actually simpler: resize logoForSplash such that the largest dimension is 'bestFit'
    logoForSplash.scaleToFit(bestFit, bestFit);
    
    // Center it
    const x = (splashSize - logoForSplash.bitmap.width) / 2;
    const y = (splashSize - logoForSplash.bitmap.height) / 2;
    
    splashCanvas.composite(logoForSplash, x, y);
    await splashCanvas.writeAsync(splashOut);
    console.log('Generated splash-icon.png (maximized)');

  } catch (error) {
    console.error('Error processing images:', error);
    process.exit(1);
  }
}

processImages();
