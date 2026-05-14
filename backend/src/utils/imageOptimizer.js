// Simple image optimizer for local development (no AWS needed)
const fs = require('fs');
const path = require('path');

// Create uploads folder if it doesn't exist
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Simple optimization - just copy the file
async function optimizeImage(inputPath, options = {}) {
  // For now, just return the original file buffer
  return fs.readFileSync(inputPath);
}

// Save file locally instead of S3
async function uploadToS3(buffer, key) {
  const localPath = path.join(uploadsDir, key);
  const dir = path.dirname(localPath);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(localPath, buffer);
  
  // Return a local URL
  return `http://localhost:5000/uploads/${key}`;
}

// Generate multiple image sizes
async function generateResponsiveImages(inputPath, propertyId) {
  const sizes = [
    { width: 400, height: 300, suffix: 'small' },
    { width: 800, height: 600, suffix: 'medium' },
    { width: 1200, height: 800, suffix: 'large' }
  ];

  const urls = {};
  const buffer = fs.readFileSync(inputPath);

  for (const size of sizes) {
    const filename = `${Date.now()}_${size.suffix}.jpg`;
    const key = `properties/${propertyId}/${filename}`;
    const url = await uploadToS3(buffer, key);
    urls[size.suffix] = url;
  }

  return urls;
}

module.exports = {
  optimizeImage,
  uploadToS3,
  generateResponsiveImages
};