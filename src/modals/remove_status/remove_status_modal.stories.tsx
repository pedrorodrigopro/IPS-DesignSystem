// Modals / Remove status — confirmation before the booked status of a workforce member is removed.
// Opens from the × of a Booked WM pill (Manage roles). Cancel / × / ESC / overlay close it; Confirm removes the status.

import { useState } from "react";
import type { Meta, StoryFn } from "@storybook/react";

import { RemoveStatusModal } from "./remove_status_modal";
import { Button } from "../../components/button/button";
import { ToastProvider, useToast } from "../../components/toast/toast";

export default {
  title: "Modals/Remove status",
  component: RemoveStatusModal,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Remove status: asks for confirmation before the booked status is removed from a workforce member on an activity. " +
          "`name` is the workforce member as shown in the Booked WM pill. Built on the IPS Modal: Cancel (secondary, left) and Confirm (destructive, right) in the Actions bar. " +
          "Confirm calls `onConfirm` and closes the dialog; Cancel, the close icon, ESC and the overlay just close it.",
      },
    },
  },
} satisfies Meta<typeof RemoveStatusModal>;

function Demo({ name }: { name: string }) {
  const [open, setOpen] = useState(true);
  const { showToast } = useToast();
  return (
    <>
      <Button kind="primary" size="regular" onClick={() => setOpen(true)}>Open modal</Button>
      <RemoveStatusModal
        open={open}
        onClose={() => setOpen(false)}
        name={name}
        onConfirm={() => showToast({ type: "success", message: `Booked status removed from ${name}` })}
      />
    </>
  );
}

export const RemoveStatus: StoryFn<typeof RemoveStatusModal> = () => <ToastProvider><Demo name="Gerard Chaudhari" /></ToastProvider>;
