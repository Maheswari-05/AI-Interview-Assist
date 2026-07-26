import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDangerous?: boolean;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

/**
 * Confirm Dialog Component
 * Reusable confirmation dialog for actions like logout, delete, etc.
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDangerous = false,
  isLoading = false,
  onConfirm,
  onCancel,
}) => {
  const [isConfirming, setIsConfirming] = React.useState(false);

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      await onConfirm();
    } catch (error) {
      console.error('Confirmation failed:', error);
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm"
          >
            <div className="bg-white rounded-2xl shadow-warm-xl border border-[rgba(181,155,122,0.18)] overflow-hidden">
              {/* Header */}
              <div
                className={`px-6 py-4 flex items-center justify-between ${
                  isDangerous ? 'bg-[#DC2626]/5 border-b border-[#DC2626]/10' : 'bg-[#F7EFE4] border-b border-[rgba(181,155,122,0.12)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  {isDangerous && (
                    <div className="w-8 h-8 rounded-lg bg-[#DC2626]/10 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
                    </div>
                  )}
                  <h2 className="text-lg font-bold text-[#1C1917] font-heading">{title}</h2>
                </div>
                <button
                  onClick={onCancel}
                  disabled={isConfirming}
                  className="p-1 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5 text-[#A8A29E]" />
                </button>
              </div>

              {/* Body */}
              <div className="px-6 py-4">
                <p className="text-sm text-[#57534E] leading-relaxed">{message}</p>
              </div>

              {/* Actions */}
              <div className="px-6 py-4 bg-[#F7EFE4] border-t border-[rgba(181,155,122,0.12)] flex gap-3">
                <button
                  onClick={onCancel}
                  disabled={isConfirming}
                  className="flex-1 px-4 py-2.5 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] text-[#57534E] font-semibold text-sm hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed font-heading"
                >
                  {cancelText}
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={isConfirming || isLoading}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-white font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed font-heading flex items-center justify-center gap-2 ${
                    isDangerous
                      ? 'bg-[#DC2626] hover:bg-[#B91C1C] shadow-warm'
                      : 'gradient-primary shadow-warm hover:shadow-warm-lg'
                  }`}
                >
                  {isConfirming || isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    confirmText
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;
