import { inject, type InjectionKey, type Ref } from 'vue'

export interface TabContext {
  active: Ref<string>
  setActive: (value: string) => void
}

export const TAB_CONTEXT_KEY = Symbol('TabContext') as InjectionKey<TabContext>

export function useTabContext() {
  const ctx = inject(TAB_CONTEXT_KEY)

  if (!ctx) {
    throw new Error('[Tab UI] Os componentes filhos devem ser utilizados dentro de um componente <Tab>.')
  }

  return ctx
}
