export interface ConfirmDialogOptions {
  title?: string
  text?: string
  confirmText?: string
  cancelText?: string
  variant?: 'destructive' | 'primary' | 'default'
}

/** Tampilkan dialog konfirmasi; resolve true jika user menekan tombol konfirmasi. */
export declare function confirmDialog(options?: ConfirmDialogOptions): Promise<boolean>
