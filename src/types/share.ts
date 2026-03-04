import { Flow, Todo } from './index';

export type ShareableItem = Flow | Todo;

export interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: ShareableItem;
}
