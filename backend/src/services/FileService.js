const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

class FileService {
  constructor() {
    this.basePath = process.env.FILES_BASE_PATH || '/app';
    this.firmwarePath = path.join(this.basePath, 'firmware');
    this.backupsPath = path.join(this.basePath, 'backups');
    this.logsPath = path.join(this.basePath, 'logs');
    this.uploadsPath = path.join(this.basePath, 'uploads');
    
    this.initializeDirectories();
  }

  async initializeDirectories() {
    const directories = [
      this.firmwarePath,
      this.backupsPath,
      this.logsPath,
      this.uploadsPath
    ];

    for (const dir of directories) {
      try {
        await fs.mkdir(dir, { recursive: true });
        console.log(`✅ Directory created: ${dir}`);
      } catch (error) {
        console.error(`❌ Error creating directory ${dir}:`, error);
      }
    }
  }

  // Firmware Package Management
  async saveFirmwarePackage(file, packageId) {
    try {
      const fileName = `${packageId}.bin`;
      const filePath = path.join(this.firmwarePath, fileName);
      
      await fs.writeFile(filePath, file.buffer);
      
      const sha256 = await this.calculateSHA256(file.buffer);
      const stats = await fs.stat(filePath);
      
      return {
        filePath: `/firmware/${fileName}`,
        sha256,
        size: stats.size,
        uploadedAt: new Date()
      };
    } catch (error) {
      console.error('Error saving firmware package:', error);
      throw new Error('Failed to save firmware package');
    }
  }

  async getFirmwarePackage(packageId) {
    try {
      const fileName = `${packageId}.bin`;
      const filePath = path.join(this.firmwarePath, fileName);
      
      const data = await fs.readFile(filePath);
      return {
        data,
        size: data.length,
        sha256: await this.calculateSHA256(data)
      };
    } catch (error) {
      console.error('Error getting firmware package:', error);
      throw new Error('Firmware package not found');
    }
  }

  async deleteFirmwarePackage(packageId) {
    try {
      const fileName = `${packageId}.bin`;
      const filePath = path.join(this.firmwarePath, fileName);
      
      await fs.unlink(filePath);
      return true;
    } catch (error) {
      console.error('Error deleting firmware package:', error);
      throw new Error('Failed to delete firmware package');
    }
  }

  // Backup Management
  async saveBackup(deviceId, backupData, operationId) {
    try {
      const deviceDir = path.join(this.backupsPath, deviceId);
      await fs.mkdir(deviceDir, { recursive: true });
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `backup_${timestamp}_${operationId}.bin`;
      const filePath = path.join(deviceDir, fileName);
      
      await fs.writeFile(filePath, backupData);
      
      const sha256 = await this.calculateSHA256(backupData);
      const stats = await fs.stat(filePath);
      
      return {
        filePath: `/backups/${deviceId}/${fileName}`,
        sha256,
        size: stats.size,
        createdAt: new Date()
      };
    } catch (error) {
      console.error('Error saving backup:', error);
      throw new Error('Failed to save backup');
    }
  }

  async getBackup(deviceId, backupPath) {
    try {
      const fullPath = path.join(this.basePath, backupPath);
      const data = await fs.readFile(fullPath);
      
      return {
        data,
        size: data.length,
        sha256: await this.calculateSHA256(data)
      };
    } catch (error) {
      console.error('Error getting backup:', error);
      throw new Error('Backup not found');
    }
  }

  async listDeviceBackups(deviceId) {
    try {
      const deviceDir = path.join(this.backupsPath, deviceId);
      const files = await fs.readdir(deviceDir);
      
      const backups = [];
      for (const file of files) {
        const filePath = path.join(deviceDir, file);
        const stats = await fs.stat(filePath);
        
        backups.push({
          fileName: file,
          filePath: `/backups/${deviceId}/${file}`,
          size: stats.size,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime
        });
      }
      
      return backups.sort((a, b) => b.createdAt - a.createdAt);
    } catch (error) {
      console.error('Error listing device backups:', error);
      return [];
    }
  }

  // Logs Management
  async saveOperationLog(jobId, logData) {
    try {
      const fileName = `${jobId}.log`;
      const filePath = path.join(this.logsPath, fileName);
      
      const logContent = typeof logData === 'string' ? logData : JSON.stringify(logData, null, 2);
      await fs.writeFile(filePath, logContent);
      
      return {
        filePath: `/logs/${fileName}`,
        size: logContent.length,
        createdAt: new Date()
      };
    } catch (error) {
      console.error('Error saving operation log:', error);
      throw new Error('Failed to save operation log');
    }
  }

  async getOperationLog(jobId) {
    try {
      const fileName = `${jobId}.log`;
      const filePath = path.join(this.logsPath, fileName);
      
      const data = await fs.readFile(filePath, 'utf8');
      return {
        content: data,
        size: data.length,
        createdAt: (await fs.stat(filePath)).birthtime
      };
    } catch (error) {
      console.error('Error getting operation log:', error);
      throw new Error('Operation log not found');
    }
  }

  async appendToLog(jobId, message) {
    try {
      const fileName = `${jobId}.log`;
      const filePath = path.join(this.logsPath, fileName);
      
      const timestamp = new Date().toISOString();
      const logEntry = `[${timestamp}] ${message}\n`;
      
      await fs.appendFile(filePath, logEntry);
    } catch (error) {
      console.error('Error appending to log:', error);
      throw new Error('Failed to append to log');
    }
  }

  // Utility Methods
  async calculateSHA256(data) {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  async verifyFileIntegrity(filePath, expectedSHA256) {
    try {
      const data = await fs.readFile(filePath);
      const actualSHA256 = await this.calculateSHA256(data);
      return actualSHA256 === expectedSHA256;
    } catch (error) {
      console.error('Error verifying file integrity:', error);
      return false;
    }
  }

  async getFileInfo(filePath) {
    try {
      const fullPath = path.join(this.basePath, filePath);
      const stats = await fs.stat(fullPath);
      
      return {
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory()
      };
    } catch (error) {
      console.error('Error getting file info:', error);
      throw new Error('File not found');
    }
  }

  // Cleanup Methods
  async cleanupOldBackups(deviceId, maxAge = 30 * 24 * 60 * 60 * 1000) { // 30 days
    try {
      const deviceDir = path.join(this.backupsPath, deviceId);
      const files = await fs.readdir(deviceDir);
      
      const now = Date.now();
      let deletedCount = 0;
      
      for (const file of files) {
        const filePath = path.join(deviceDir, file);
        const stats = await fs.stat(filePath);
        
        if (now - stats.birthtime.getTime() > maxAge) {
          await fs.unlink(filePath);
          deletedCount++;
        }
      }
      
      return deletedCount;
    } catch (error) {
      console.error('Error cleaning up old backups:', error);
      return 0;
    }
  }

  async cleanupOldLogs(maxAge = 7 * 24 * 60 * 60 * 1000) { // 7 days
    try {
      const files = await fs.readdir(this.logsPath);
      
      const now = Date.now();
      let deletedCount = 0;
      
      for (const file of files) {
        const filePath = path.join(this.logsPath, file);
        const stats = await fs.stat(filePath);
        
        if (now - stats.birthtime.getTime() > maxAge) {
          await fs.unlink(filePath);
          deletedCount++;
        }
      }
      
      return deletedCount;
    } catch (error) {
      console.error('Error cleaning up old logs:', error);
      return 0;
    }
  }

  // Storage Statistics
  async getStorageStats() {
    try {
      const stats = {
        firmware: await this.getDirectoryStats(this.firmwarePath),
        backups: await this.getDirectoryStats(this.backupsPath),
        logs: await this.getDirectoryStats(this.logsPath),
        uploads: await this.getDirectoryStats(this.uploadsPath)
      };
      
      return stats;
    } catch (error) {
      console.error('Error getting storage stats:', error);
      return null;
    }
  }

  async getDirectoryStats(dirPath) {
    try {
      const files = await fs.readdir(dirPath);
      let totalSize = 0;
      let fileCount = 0;
      
      for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stats = await fs.stat(filePath);
        
        if (stats.isFile()) {
          totalSize += stats.size;
          fileCount++;
        }
      }
      
      return {
        fileCount,
        totalSize,
        totalSizeMB: Math.round(totalSize / (1024 * 1024) * 100) / 100
      };
    } catch (error) {
      return { fileCount: 0, totalSize: 0, totalSizeMB: 0 };
    }
  }
}

// Multer configuration for file uploads
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Only allow .bin files for firmware
    if (file.mimetype === 'application/octet-stream' || file.originalname.endsWith('.bin')) {
      cb(null, true);
    } else {
      cb(new Error('Only .bin files are allowed for firmware packages'), false);
    }
  }
});

module.exports = { FileService, upload };
