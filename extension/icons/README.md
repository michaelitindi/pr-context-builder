# Extension Icons

SVG icons are provided:
- icon16.svg (16x16) - Toolbar
- icon32.svg (32x32) - Windows
- icon48.svg (48x48) - Extensions page
- icon128.svg (128x128) - Chrome Web Store

## Converting to PNG (Optional)

Some Chrome versions prefer PNG icons. To convert:

### Using ImageMagick:
```bash
for size in 16 32 48 128; do
  convert -background none icons/icon${size}.svg icons/icon${size}.png
done
```

### Using an online tool:
Visit https://svgtopng.com and convert each SVG file.

Then update manifest.json to use .png instead of .svg.
