import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';
import { v4 as uuidv4 } from 'uuid';

export const MediaService = {
  /**
   * Upload an image to Firebase Storage and return the public URL
   * @param file The file object (Blob or File)
   * @param path The storage path (e.g., 'flows/images' or 'manuals/images')
   */
  uploadImage: async (file: Blob | File, path: string = 'flows/images'): Promise<string> => {
    const fileExtension = file instanceof File ? file.name.split('.').pop() : 'png';
    const fileName = `${uuidv4()}.${fileExtension}`;
    const storageRef = ref(storage, `${path}/${fileName}`);
    
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  },

  /**
   * Helper to handle step-specific visuals
   */
  uploadStepVisual: async (file: Blob | File, flowId: string, stepId: string, isOriginal: boolean = false): Promise<string> => {
    const folder = isOriginal ? 'originals' : 'user_uploads';
    const path = `flows/${flowId}/${stepId}/${folder}`;
    return await MediaService.uploadImage(file, path);
  }
};
