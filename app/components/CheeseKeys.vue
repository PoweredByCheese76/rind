<script setup lang="ts">
// The same two keys in every app: "/" goes to search, when the page has one,
// and "?" shows what the keys are (useCheeseKeys). In the bar of an app with
// `cheese.system`.
import { isTyping } from '../utils/keys'

const { cheese } = useAppConfig()
const keys = useCheeseKeys()
const open = ref(false)
const hasSearch = ref(false)
const goKeys = ref('Ctrl K')
function search(): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>('[data-cheese-search]')].find(el => el.offsetParent !== null)
}
function onKey(e: KeyboardEvent) {
  if (isTyping(e)) return
  if (e.key === '/') {
    const el = search()
    if (!el) return
    e.preventDefault()
    // A box takes the focus; a button that opens the search is pressed.
    if (el.matches('input, textarea')) el.focus()
    else el.click()
  }
  else if (e.key === '?') {
    e.preventDefault()
    hasSearch.value = !!search()
    open.value = true
  }
}
onMounted(() => { if (/Mac|iPhone|iPad/.test(navigator.platform)) goKeys.value = '⌘K' })
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <CheeseDialog v-model:open="open" title="Keyboard shortcuts">
    <dl>
      <div v-if="cheese.go"><dt>Go to an app or a page</dt><dd><kbd>{{ goKeys }}</kbd></dd></div>
      <div v-if="hasSearch"><dt>Search</dt><dd><kbd>/</kbd></dd></div>
      <div v-for="k in keys" :key="k.keys + k.does"><dt>{{ k.does }}</dt><dd><kbd>{{ k.keys }}</kbd></dd></div>
      <div><dt>Show these shortcuts</dt><dd><kbd>?</kbd></dd></div>
    </dl>
  </CheeseDialog>
</template>

<style scoped>
dl { margin: 0; }
dl > div { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 8px 0; border-bottom: 1px solid var(--cheese-rule); }
dl > div:last-child { border-bottom: 0; }
dt { font-size: var(--cheese-text-small); }
dd { margin: 0; }
kbd { padding: 2px 8px; font: 600 13px/1.4 var(--cheese-font-data); color: var(--cheese-ink); background: var(--cheese-hover); border: 1px solid var(--cheese-rule); border-radius: 6px; }
</style>
