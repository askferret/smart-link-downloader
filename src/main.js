const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs-extra');
const axios = require('axios');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'hiddenInset',
    show: false
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open DevTools in development
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Smart filename generator
function generateSmartFilename(context, url) {
  // Extract file extension from URL
  const urlPath = new URL(url).pathname;
  const extension = path.extname(urlPath) || '.pdf'; // Default to .pdf if no extension
  
  // Clean and process the context
  let filename = context
    // Remove common prefixes and suffixes
    .replace(/^(.*?)\s*-\s*["']?/, '') // Remove company/author prefix
    .replace(/["']\s*-.*$/, '') // Remove trailing info after title
    .replace(/\s*-\s*(January|February|March|April|May|June|July|August|September|October|November|December)\s*\d{4}.*$/i, '') // Remove dates
    .replace(/\s*-\s*no public link.*$/i, '') // Remove "no public link"
    .replace(/https?:\/\/[^\s]+/g, '') // Remove any remaining URLs
    // Clean up the text
    .replace(/[""]/g, '"') // Normalize quotes
    .replace(/^["']|["']$/g, '') // Remove surrounding quotes
    .trim();
  
  // If we still have quotes around the title, extract just the content
  const quotedMatch = filename.match(/["']([^"']+)["']/);
  if (quotedMatch) {
    filename = quotedMatch[1];
  }
  
  // Remove invalid filename characters
  filename = filename
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  
  // Limit length (keep it reasonable for file systems)
  const maxLength = 100;
  if (filename.length > maxLength) {
    // Try to break at word boundaries
    const truncated = filename.substring(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');
    filename = lastSpace > maxLength * 0.7 ? truncated.substring(0, lastSpace) : truncated;
  }
  
  // Ensure we have a valid filename
  if (!filename || filename.length < 3) {
    // Fallback to URL-based naming
    const urlFilename = path.basename(urlPath, path.extname(urlPath));
    filename = urlFilename || 'download_' + Date.now();
  }
  
  return filename + extension;
}

// Extract links and context from text
function extractLinksWithContext(text) {
  const lines = text.split('\n').filter(line => line.trim());
  const results = [];
  
  // URL regex pattern
  const urlRegex = /https?:\/\/[^\s]+/g;
  
  for (const line of lines) {
    const urls = line.match(urlRegex);
    if (urls) {
      for (const url of urls) {
        // Use the entire line as context, but clean it up
        const context = line.replace(urlRegex, '').trim();
        if (context) {
          results.push({
            url: url,
            context: context,
            originalLine: line
          });
        }
      }
    }
  }
  
  return results;
}

// Download file with progress tracking
async function downloadFile(url, filepath, progressCallback) {
  try {
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream',
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    const totalLength = response.headers['content-length'];
    let downloadedLength = 0;
    
    const writer = fs.createWriteStream(filepath);
    
    response.data.on('data', (chunk) => {
      downloadedLength += chunk.length;
      if (totalLength && progressCallback) {
        const progress = (downloadedLength / totalLength) * 100;
        progressCallback(progress);
      }
    });
    
    response.data.pipe(writer);
    
    return new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
      response.data.on('error', reject);
    });
  } catch (error) {
    throw new Error(`Download failed: ${error.message}`);
  }
}

// IPC Handlers
ipcMain.handle('select-download-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory', 'createDirectory'],
    title: 'Select Download Folder'
  });
  
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle('extract-links', async (event, text) => {
  return extractLinksWithContext(text);
});

ipcMain.handle('download-files', async (event, links, downloadPath) => {
  const results = [];
  
  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    
    try {
      // Generate smart filename
      const filename = generateSmartFilename(link.context, link.url);
      const filepath = path.join(downloadPath, filename);
      
      // Send progress update
      event.sender.send('download-progress', {
        index: i,
        total: links.length,
        filename: filename,
        status: 'downloading'
      });
      
      // Download the file
      await downloadFile(link.url, filepath, (progress) => {
        event.sender.send('file-progress', {
          index: i,
          progress: progress
        });
      });
      
      results.push({
        index: i,
        filename: filename,
        filepath: filepath,
        status: 'success',
        url: link.url
      });
      
      event.sender.send('download-progress', {
        index: i,
        total: links.length,
        filename: filename,
        status: 'completed'
      });
      
    } catch (error) {
      results.push({
        index: i,
        filename: `failed_${i}`,
        status: 'error',
        error: error.message,
        url: link.url
      });
      
      event.sender.send('download-progress', {
        index: i,
        total: links.length,
        filename: `Error: ${error.message}`,
        status: 'error'
      });
    }
  }
  
  return results;
});
