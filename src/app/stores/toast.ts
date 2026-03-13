import { defineStore } from 'pinia'
import { ref } from 'vue'

import { nanoid } from 'nanoid'

export type ToastTone = 'success' | 'warning' | 'danger' | 'info'

export interface AppToast {
  id: string
  tone: ToastTone
  title: string
  description?: string
  action?: 'restore-last-undo'
}

export const useToastStore = defineStore('toast', () => {
  const toasts = ref<AppToast[]>([])

  function push(toast: Omit<AppToast, 'id'>) {
    const id = nanoid(8)
    toasts.value = [...toasts.value, { ...toast, id }]

    window.setTimeout(() => {
      dismiss(id)
    }, 4200)
  }

  function dismiss(id: string) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  return {
    dismiss,
    push,
    toasts,
  }
})
