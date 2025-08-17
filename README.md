# Smart Link Downloader

An intelligent batch file downloader that recognizes links and names files based on context. Built with Electron for cross-platform compatibility.

## Features

- **Smart File Naming**: Automatically generates descriptive filenames based on the context around links
- **Batch Downloading**: Download multiple files simultaneously with progress tracking
- **Context-Aware**: Extracts meaningful information from surrounding text to create intelligent filenames
- **Cross-Platform**: Works on Windows, macOS, and Linux
- **Modern UI**: Clean, intuitive interface built with modern web technologies

## Screenshots

![Smart Link Downloader Interface](screenshots/interface.png)

## Installation

### Prerequisites
- Node.js 20.18.0 or higher
- npm 9.0.0 or higher

### Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/smart-link-downloader.git
   cd smart-link-downloader
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the application:
   ```bash
   npm start
   ```

## Usage

1. **Select Download Folder**: Choose where you want to save your downloaded files
2. **Paste Text**: Copy and paste text containing links (e.g., from research papers, articles, etc.)
3. **Extract Links**: The app will automatically detect URLs and generate smart filenames
4. **Download**: Click "Download All Files" to start the batch download process

### Example Input
```
ABI Research - "101 Tech Trends That Will—And Won't—Shape 2025" - December 2024 - https://example.com/file.pdf
Accenture - "Technology Vision 2025: AI Declaration" - January 2025 - https://example.com/tech-vision.pdf
```

### Generated Filenames
- `101 Tech Trends That Will—And Won't—Shape 2025.pdf`
- `Technology Vision 2025 AI Declaration.pdf`

## Development

### Scripts
- `npm start` - Start the application in development mode
- `npm run dev` - Start with DevTools open
- `npm run build` - Build the application for distribution
- `npm run build-mac` - Build specifically for macOS

### Project Structure
```
src/
├── main.js          # Main Electron process
├── preload.js       # Preload script for security
├── index.html       # Main application interface
└── styles/          # CSS stylesheets
```

## Technologies Used

- **Electron** - Cross-platform desktop application framework
- **Node.js** - JavaScript runtime
- **Axios** - HTTP client for downloads
- **Cheerio** - HTML parsing for context extraction

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions, please:
1. Check the [Issues](https://github.com/yourusername/smart-link-downloader/issues) page
2. Create a new issue with detailed information about your problem

## Roadmap

- [ ] Add support for more file types
- [ ] Implement download resume functionality
- [ ] Add batch download scheduling
- [ ] Create browser extension for easier link extraction
- [ ] Add cloud storage integration
