import { useState } from 'react';
import { ShareableItem } from '../types/share';

export const useShare = (item: ShareableItem) => {
  const [copied, setCopied] = useState(false);

  // Mock link generation based on item type and ID
  // In a real app, this might call an API to generate a signed URL
  const generateLink = () => {
    const baseUrl = window.location.origin;
    
    if (item.type === 'flow') {
      const source = (item as any).source;
      if (source === 'community' || source === 'manual') {
        // Direct link to the flow in the app
        return `${baseUrl}/flow/${item.id}?source=${source}`;
      }
    }

    const typePath = item.type === 'flow' ? 'f' : 't';
    // Mocking a hash for the "24h snapshot"
    const mockHash = btoa(`${item.id}-${Date.now()}`).substring(0, 8);
    return `${baseUrl}/share/${typePath}/${mockHash}`;
  };

  const shareLink = generateLink();

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch (err) {
      console.error('Failed to copy:', err);
      return false;
    }
  };

  return {
    shareLink,
    copied,
    copyToClipboard
  };
};
