import { useState } from 'react'

export const useLoadingStates = () => {
  const [loadingStates, setLoadingStates] = useState({
    sections: new Set(), // For section operations like 'adding', 'editing-0', etc.
    items: new Set(), // For item operations
    addingItem: null, // { sectionIdx, type }
    deletingSection: null, // sectionIdx
    deletingItem: null, // { sectionIdx, itemIdx }
    reorderingSections: false,
    reorderingItems: null, // sectionIdx
    savingContent: null, // { sectionIdx, itemIdx }
    savingDescription: null, // { sectionIdx, itemIdx }
  })

  // Helper functions for managing loading states
  const setAddingSection = (isAdding) => {
    setLoadingStates(prev => ({
      ...prev,
      sections: isAdding 
        ? new Set([...prev.sections, 'adding'])
        : new Set([...prev.sections].filter(id => id !== 'adding'))
    }))
  }

  const setEditingSection = (sectionIdx, isEditing) => {
    const editingId = `editing-${sectionIdx}`
    setLoadingStates(prev => ({
      ...prev,
      sections: isEditing
        ? new Set([...prev.sections, editingId])
        : new Set([...prev.sections].filter(id => id !== editingId))
    }))
  }

  const setDeletingSection = (sectionIdx) => {
    setLoadingStates(prev => ({
      ...prev,
      deletingSection: sectionIdx
    }))
  }

  const clearDeletingSection = () => {
    setLoadingStates(prev => ({
      ...prev,
      deletingSection: null
    }))
  }

  const setAddingItem = (sectionIdx, type) => {
    setLoadingStates(prev => ({
      ...prev,
      addingItem: { sectionIdx, type }
    }))
  }

  const clearAddingItem = () => {
    setLoadingStates(prev => ({
      ...prev,
      addingItem: null
    }))
  }

  const setDeletingItem = (sectionIdx, itemIdx) => {
    setLoadingStates(prev => ({
      ...prev,
      deletingItem: { sectionIdx, itemIdx }
    }))
  }

  const clearDeletingItem = () => {
    setLoadingStates(prev => ({
      ...prev,
      deletingItem: null
    }))
  }

  const setReorderingSections = (isReordering) => {
    setLoadingStates(prev => ({
      ...prev,
      reorderingSections: isReordering
    }))
  }

  const setReorderingItems = (sectionIdx) => {
    setLoadingStates(prev => ({
      ...prev,
      reorderingItems: sectionIdx
    }))
  }

  const clearReorderingItems = () => {
    setLoadingStates(prev => ({
      ...prev,
      reorderingItems: null
    }))
  }

  const setSavingContent = (sectionIdx, itemIdx) => {
    setLoadingStates(prev => ({
      ...prev,
      savingContent: { sectionIdx, itemIdx }
    }))
  }

  const clearSavingContent = () => {
    setLoadingStates(prev => ({
      ...prev,
      savingContent: null
    }))
  }

  const setSavingDescription = (sectionIdx, itemIdx) => {
    setLoadingStates(prev => ({
      ...prev,
      savingDescription: { sectionIdx, itemIdx }
    }))
  }

  const clearSavingDescription = () => {
    setLoadingStates(prev => ({
      ...prev,
      savingDescription: null
    }))
  }

  // Check if any operation is in progress
  const isAnyLoading = () => {
    return (
      loadingStates.sections.size > 0 ||
      loadingStates.items.size > 0 ||
      loadingStates.addingItem !== null ||
      loadingStates.deletingSection !== null ||
      loadingStates.deletingItem !== null ||
      loadingStates.reorderingSections ||
      loadingStates.reorderingItems !== null ||
      loadingStates.savingContent !== null ||
      loadingStates.savingDescription !== null
    )
  }

  // Check if specific section is loading
  const isSectionLoading = (sectionIdx) => {
    return (
      loadingStates.sections.has('adding') ||
      loadingStates.sections.has(`editing-${sectionIdx}`) ||
      loadingStates.deletingSection === sectionIdx ||
      loadingStates.reorderingSections
    )
  }

  // Check if specific item is loading
  const isItemLoading = (sectionIdx, itemIdx) => {
    return (
      (loadingStates.addingItem?.sectionIdx === sectionIdx) ||
      (loadingStates.deletingItem?.sectionIdx === sectionIdx && 
       loadingStates.deletingItem?.itemIdx === itemIdx) ||
      loadingStates.reorderingItems === sectionIdx ||
      (loadingStates.savingContent?.sectionIdx === sectionIdx && 
       loadingStates.savingContent?.itemIdx === itemIdx) ||
      (loadingStates.savingDescription?.sectionIdx === sectionIdx && 
       loadingStates.savingDescription?.itemIdx === itemIdx)
    )
  }

  return {
    loadingStates,
    setLoadingStates,
    // Helper functions
    setAddingSection,
    setEditingSection,
    setDeletingSection,
    clearDeletingSection,
    setAddingItem,
    clearAddingItem,
    setDeletingItem,
    clearDeletingItem,
    setReorderingSections,
    setReorderingItems,
    clearReorderingItems,
    setSavingContent,
    clearSavingContent,
    setSavingDescription,
    clearSavingDescription,
    // Status checkers
    isAnyLoading,
    isSectionLoading,
    isItemLoading,
  }
}