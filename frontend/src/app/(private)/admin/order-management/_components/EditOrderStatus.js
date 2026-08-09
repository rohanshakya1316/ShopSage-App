"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "react-toastify";
import { updateOrderStatus } from "@/api/orders";
import {
  ORDER_STATUS_PENDING,
  ORDER_STATUS_CONFIRMED,
  ORDER_STATUS_SHIPPED,
  ORDER_STATUS_DELIVERED,
  ORDER_STATUS_CANCELLED,
} from "@/constants/orderStatus";

const statusOptions = [
  ORDER_STATUS_PENDING,
  ORDER_STATUS_CONFIRMED,
  ORDER_STATUS_SHIPPED,
  ORDER_STATUS_DELIVERED,
  ORDER_STATUS_CANCELLED,
];

// Define which statuses each current status can move to
const allowedTransitions = {
  [ORDER_STATUS_PENDING]: [ORDER_STATUS_CONFIRMED, ORDER_STATUS_CANCELLED],

  [ORDER_STATUS_CONFIRMED]: [ORDER_STATUS_SHIPPED, ORDER_STATUS_DELIVERED],

  [ORDER_STATUS_SHIPPED]: [ORDER_STATUS_DELIVERED],

  [ORDER_STATUS_DELIVERED]: [],

  [ORDER_STATUS_CANCELLED]: [],
};

const EditOrderStatus = ({ order, onUpdated, openUpward }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const allowedStatuses = allowedTransitions[order.status] || [];

  const handleChange = async (newStatus) => {
    // Don't do anything if selecting the current status
    if (newStatus === order.status) {
      setOpen(false);
      return;
    }

    // Check whether this transition is allowed
    if (!allowedStatuses.includes(newStatus)) {
      toast.error(
        `Order cannot be changed from ${order.status} to ${newStatus}.`,
      );
      setOpen(false);
      return;
    }

    setLoading(true);

    try {
      const updated = await updateOrderStatus(order._id, newStatus);

      onUpdated(updated);

      toast.success("Order status updated.");

      window.location.reload();
    } catch (error) {
      toast.error(error?.response?.data || "Failed to update status.");
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={loading}
        className="text-primary hover:text-primary-hover disabled:opacity-50"
      >
        <Pencil size={16} />
      </button>

      {open && (
        <>
          {/* Click-outside overlay */}
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />

          <div
            className={`absolute right-0 z-40 bg-white border border-slate-200 rounded-lg shadow-lg py-1 w-36 ${
              openUpward ? "bottom-full mb-2" : "top-full mt-2"
            }`}
          >
            {statusOptions.map((status) => {
              const isCurrentStatus = status === order.status;
              const isAllowed = allowedStatuses.includes(status);

              const isDisabled = isCurrentStatus || !isAllowed;

              return (
                <button
                  key={status}
                  onClick={() => handleChange(status)}
                  disabled={isDisabled}
                  className={`w-full text-left px-3 py-2 text-xs font-medium transition-colors
                    ${
                      isDisabled
                        ? "text-slate-300 cursor-not-allowed"
                        : "text-body hover:bg-slate-50"
                    }
                    ${isCurrentStatus ? "text-primary font-semibold" : ""}
                  `}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default EditOrderStatus;
