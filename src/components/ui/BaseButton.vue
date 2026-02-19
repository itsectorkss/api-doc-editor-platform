<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
    size?: 'sm' | 'md'
    disabled?: boolean
    type?: 'button' | 'submit'
    class?: string
  }>(),
  { variant: 'primary', size: 'md', type: 'button' }
)

const cls = computed(() => {
  const base =
    'inline-flex items-center justify-center rounded-md font-medium transition px-3 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed'
  const size = props.size === 'sm' ? 'px-2 py-1 text-xs' : ''
  const v =
    props.variant === 'primary'
      ? 'bg-slate-900 text-white hover:bg-slate-800'
      : props.variant === 'secondary'
        ? 'bg-slate-100 text-slate-900 hover:bg-slate-200'
        : props.variant === 'danger'
          ? 'bg-red-600 text-white hover:bg-red-700'
          : 'bg-transparent text-slate-700 hover:bg-slate-100'
  return [base, size, v, props.class ?? ''].join(' ')
})
</script>

<template>
  <button :type="props.type" :disabled="props.disabled" :class="cls">
    <slot />
  </button>
</template>
