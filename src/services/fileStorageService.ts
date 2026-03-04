import { Flow } from '../types';

/**
 * This service simulates a mobile device's local file system (ROM).
 * In a real mobile app (Capacitor/React Native), this would use native file system APIs.
 * Here, we use localStorage to persist the "files" but maintain a file-based abstraction.
 */

const FILE_EXTENSION = '.flow';
const ROM_INDEX_KEY = 'flowmaster_rom_index';

export const FileStorageService = {
  /**
   * Generates a filename for a flow
   */
  getFileName: (flowId: string): string => {
    return `${flowId}${FILE_EXTENSION}`;
  },

  /**
   * Saves a flow as a .flow file to the device's ROM
   */
  saveToFile: async (flow: Flow): Promise<string> => {
    const fileName = FileStorageService.getFileName(flow.id);
    const content = JSON.stringify(flow, null, 2);
    
    // In mobile, this would be: await Filesystem.writeFile({ path: fileName, data: content, ... })
    localStorage.setItem(fileName, content);
    
    // Update index of files in ROM
    const index = FileStorageService.getFileIndex();
    if (!index.includes(fileName)) {
      localStorage.setItem(ROM_INDEX_KEY, JSON.stringify([...index, fileName]));
    }
    
    return fileName;
  },

  /**
   * Reads a .flow file from the device's ROM
   */
  readFromFile: async (fileName: string): Promise<Flow | null> => {
    const content = localStorage.getItem(fileName);
    if (!content) return null;
    
    try {
      return JSON.parse(content) as Flow;
    } catch (e) {
      console.error(`Failed to parse flow file: ${fileName}`, e);
      return null;
    }
  },

  /**
   * Deletes a .flow file from the device's ROM
   */
  deleteFile: async (fileName: string): Promise<void> => {
    localStorage.removeItem(fileName);
    const index = FileStorageService.getFileIndex().filter(f => f !== fileName);
    localStorage.setItem(ROM_INDEX_KEY, JSON.stringify(index));
  },

  /**
   * Lists all .flow files in the ROM
   */
  listFlowFiles: async (): Promise<string[]> => {
    return FileStorageService.getFileIndex();
  },

  /**
   * Internal helper to get the list of files
   */
  getFileIndex: (): string[] => {
    const stored = localStorage.getItem(ROM_INDEX_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  /**
   * Exports a flow as a downloadable file (for web simulation of "sharing" or "moving" files)
   */
  exportAsDownload: (flow: Flow) => {
    const fileName = FileStorageService.getFileName(flow.id);
    const blob = new Blob([JSON.stringify(flow, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};
