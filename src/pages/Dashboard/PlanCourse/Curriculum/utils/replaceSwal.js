// Helper functions untuk mengganti SweetAlert2 dengan modal notifications

export const replaceSwalSuccess = (title, text) => {
  return `await showSuccess('${title}', '${text}')`
}

export const replaceSwalError = (title, text) => {
  return `await showError('${title}', '${text}')`
}

export const replaceSwalWarning = (title, text) => {
  return `await showWarning('${title}', '${text}')`
}

export const replaceSwalInfo = (title, text) => {
  return `await showInfo('${title}', '${text}')`
}

export const replaceSwalConfirm = (title, text, confirmText = 'Ya', cancelText = 'Batal') => {
  return `const confirmed = await showConfirm({
      title: '${title}',
      message: '${text}',
      type: 'danger',
      confirmText: '${confirmText}',
      cancelText: '${cancelText}'
    })
    if (!confirmed) return`
}

export const replaceSwalInput = (title, text, inputLabel = 'Input', defaultValue = '') => {
  return `const result = await showInput({
      title: '${title}',
      message: '${text}',
      inputLabel: '${inputLabel}',
      defaultValue: '${defaultValue}'
    })
    if (!result.confirmed) return
    const inputValue = result.value`
}








