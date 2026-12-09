/**
 * Dialog konfirmasi yang dipanggil seperti fungsi, pengganti Swal.fire({ showCancelButton }).
 *
 *   if (!(await confirmDialog({ title: 'Hapus Kupon?', text: '...' }))) return
 *
 * Gayanya mengikuti modal konfirmasi yang sudah ada di halaman Categories/Language.
 * <ConfirmDialogHost /> (ConfirmDialogHost.jsx) dipasang sekali di App.jsx.
 */

let showDialog = null
const queue = []

/** Dipakai ConfirmDialogHost untuk menerima permintaan dialog. */
export function registerConfirmDialog(handler) {
  showDialog = handler
  if (handler && queue.length) {
    // Hanya permintaan terakhir yang ditampilkan; sisanya dianggap batal
    const pending = queue.splice(0)
    pending.slice(0, -1).forEach((r) => r.resolve(false))
    handler(pending[pending.length - 1])
  }
  return () => {
    if (showDialog === handler) showDialog = null
  }
}

export function confirmDialog({
  title = 'Apakah Anda yakin?',
  text = '',
  confirmText = 'Ya, Lanjutkan',
  cancelText = 'Batal',
  variant = 'destructive',
} = {}) {
  return new Promise((resolve) => {
    const request = { title, text, confirmText, cancelText, variant, resolve }
    if (showDialog) showDialog(request)
    else queue.push(request)
  })
}
