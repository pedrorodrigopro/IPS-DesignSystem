// RemoveStatusModal — confirmation shown when the × of a Booked WM pill is clicked
//   Title "Remove status" + close icon, the question with the workforce member's name (the one in the pill),
//   Actions bar: Cancel (secondary, left) | Confirm (destructive, right).
//   ESC, the overlay, the close icon and Cancel close it; Confirm calls onConfirm and closes it.

import React from "react";
import { Modal } from "../../components/modal/modal";

export type RemoveStatusModalProps = {
  open: boolean;
  /** Closes the dialog without removing anything */
  onClose: () => void;
  /** Name of the workforce member, as shown in the Booked WM pill */
  name: string;
  /** Confirm was clicked: the host removes the booked status (the dialog closes itself) */
  onConfirm: () => void;
};

const body: React.CSSProperties = {
  fontFamily: "var(--font-family)", fontSize: 14, fontWeight: 400, lineHeight: "150%", color: "var(--palette-blue-0)", margin: 0,
};

export function RemoveStatusModal({ open, onClose, name, onConfirm }: RemoveStatusModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Remove status"
      width={600}
      leftActions={[{ label: "Cancel", variant: "secondary", onClick: onClose }]}
      rightActions={[{ label: "Confirm", variant: "destructive", onClick: () => { onConfirm(); onClose(); } }]}
    >
      <p style={body}>Are you sure you want to remove the booked status from {name} on this activity?</p>
    </Modal>
  );
}
