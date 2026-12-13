<script setup lang="ts">
// The design system as an app with `cheese.system` uses it, signed in and signed out, then the older menu.
// The playground has no pages, so it says for itself that this address has nothing at it.
if (useRoute().path === '/nothing-here') throw createError({ statusCode: 404, fatal: true })
const me = ref<{ name: string, email: string } | null>({ name: 'Brie Larson-Smith', email: 'brie@example.com' })
useHead({ title: 'Overview' })
const picked = ref('')
const compact = ref(false)
useHead({ htmlAttrs: { class: computed(() => compact.value ? 'cheese-compact' : '') } })
const tab = ref('parts')
const dialog = ref(false)
const edit = ref(false)
const details = ref(false)
const saving = ref(false)
async function save() {
  saving.value = true
  await new Promise(r => setTimeout(r, 400))
  saving.value = false
  edit.value = false
  show('Saved', 'good')
}
const name = ref('HVAC filter')
const room = ref('attic')
const { show, undo } = useCheeseToast()
const removed = ref(false)
const tries = ref(0)
function remove() {
  removed.value = true
  undo('Gutters removed', () => { removed.value = false })
}
useCheesePlaces([{ label: 'No access page', run: () => { tab.value = 'denied' }, kind: 'Sample' }])
useCheeseKeys([{ keys: 'n', does: 'Add an item' }])
// As an app's sign-in callback does: without its cookies, the session guard ends a sign-in that follows a sign-out.
function signIn() {
  for (const c of signedInCookies(location.hostname, nowSeconds(), document.cookie)) document.cookie = c
  me.value = { name: 'Brie', email: 'brie@example.com' }
}
function apply(theme: 'light' | 'dark' | 'system') {
  picked.value = theme
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}
</script>

<template>
  <div>
    <CheeseTopBar :user="me" sign-in-to="/login" settings phone-nav="bottom" @sign-out="me = null" @settings="openCheeseSettings()" @theme="apply">
      <template v-if="me">
        <a href="#" aria-current="page"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M4 11 12 4l8 7M6 9.5V20h12V9.5" /></svg>Overview</a>
        <a href="#"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M3 6h18v12H3ZM3 10h18" /></svg>Accounts</a>
        <a href="#"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7" /></svg>Spending</a>
      </template>
    </CheeseTopBar>
    <main v-if="me" class="page">
      <CheesePageHeader title="Overview" :lede="`Theme picked: ${picked || 'none yet'}`">
        <CheeseButton @click="compact = !compact">Compact</CheeseButton>
        <CheeseButton @click="edit = true">Edit</CheeseButton>
        <CheeseButton @click="details = !details">Details</CheeseButton>
        <CheeseButton kind="primary" @click="dialog = true">Add an item</CheeseButton>
      </CheesePageHeader>
      <CheeseTabs v-model="tab" label="Samples" :tabs="[{ id: 'parts', label: 'Parts' }, { id: 'denied', label: 'No access' }, { id: 'down', label: 'Down' }, { id: 'first', label: 'First visit' }, { id: 'loading', label: 'Loading' }]">
        <div v-if="tab === 'parts'" class="cards">
          <CheeseCard title="Upcoming" flush>
            <template #actions><a href="#">See all</a></template>
            <CheeseTable label="Upcoming tasks">
              <thead><tr><th>Task</th><th>State</th><th class="num">Cost</th></tr></thead>
              <tbody>
                <tr><td>Replace HVAC filter</td><td><span class="cheese-chip warn">Due soon</span></td><td class="num">$24.00</td></tr>
                <tr><td>Test smoke alarms</td><td><span class="cheese-chip good">Done</span></td><td class="num">$0.00</td></tr>
                <tr v-if="!removed"><td><button type="button" @click="remove">Clean gutters</button></td><td><span class="cheese-chip bad">Overdue</span></td><td class="num">$180.00</td></tr>
              </tbody>
            </CheeseTable>
          </CheeseCard>
          <CheeseCard title="Documents" flush>
            <CheeseEmpty title="No documents yet" text="Add a warranty or a manual and it shows up here.">
              <CheeseButton @click="show('Nothing to add in the playground', 'bad')">Add a document</CheeseButton>
            </CheeseEmpty>
          </CheeseCard>
          <CheeseCard title="Form">
            <form class="form" @submit.prevent="show('Saved', 'good')">
              <CheeseField v-model="name" label="Name" hint="As it says on the box" data-cheese-search />
              <CheeseField label="Email" error="That isn't an email address" model-value="brie@" type="email" />
              <CheeseSelect v-model="room" label="Room" :options="[{ value: 'attic', label: 'Attic' }, { value: 'hall', label: 'Hall' }]" />
              <div class="row"><CheeseButton type="submit" kind="primary">Save</CheeseButton><CheeseButton kind="danger">Delete</CheeseButton><CheeseButton loading>Saving</CheeseButton><CheeseButton href="#opening" loading>Opening</CheeseButton><CheeseButton to="#going" loading>Going</CheeseButton></div>
            </form>
          </CheeseCard>
        </div>
        <template v-else-if="tab === 'down'">
          <CheeseDown banner :retry="() => {}" />
          <CheeseDown :retry="() => { tries++ }" safe="Your list is safe." />
          <p>Tried {{ tries }}</p>
        </template>
        <CheeseEmpty v-else-if="tab === 'first'" first title="Know what your home needs, and when" text="Start with one thing you own. Homefile works out its jobs and reminds you.">
          <CheeseButton kind="primary">Add your first item</CheeseButton>
        </CheeseEmpty>
        <div v-else-if="tab === 'loading'"><CheeseInfo>Grey shapes, the size of what is coming.</CheeseInfo><CheeseSkeleton /><CheeseSkeleton kind="cards" :count="3" /></div>
        <CheeseNoAccess v-else :email="me.email" note="It is by invitation." request="#" @sign-out="me = null" />
      </CheeseTabs>
      <CheeseDialog v-model:open="dialog" title="Add an item">
        <CheeseField v-model="name" label="Name" />
        <template #actions><CheeseButton @click="dialog = false">Cancel</CheeseButton><CheeseButton kind="primary" @click="dialog = false">Add</CheeseButton></template>
      </CheeseDialog>
      <CheeseSheet v-model:open="edit" title="Edit item" :saving="saving" keep @save="save">
        <form class="form" @submit.prevent="save">
          <CheeseField v-model="name" label="Item name" />
          <CheeseSelect v-model="room" label="Its room" :options="[{ value: 'attic', label: 'Attic' }, { value: 'hall', label: 'Hall' }]" />
        </form>
      </CheeseSheet>
      <CheeseSheet v-model:open="details" title="ISS (ZARYA)" lede="Crewed station · 428 km" :modal="false">
        <p>It passes over you at 9:14 PM.</p>
        <div style="height: 900px" />
      </CheeseSheet>
    </main>
    <CheeseGate
      v-else :points="['Everything in your home, with its manual and warranty', 'Jobs planned for you, with a reminder when one is due', 'Shared with the people you live with']"
      :image="{ src: '/cheese/homefile/icon-512.png', alt: 'Homefile', width: 512, height: 512 }" @sign-in="signIn"
    />
    <!-- App Settings: the panel every app's settings open in. -->
    <CheeseSettings :sections="[{ id: 'general', label: 'General' }, { id: 'alerts', label: 'Alerts', dot: 'warn' }, { id: 'household', label: 'Household' }, { id: 'members', label: 'Members' }, { id: 'data', label: 'Your data' }]" title="Homefile settings">
      <template #general>
        <CheeseSelect v-model="room" label="Default room" :options="[{ value: 'attic', label: 'Attic' }, { value: 'hall', label: 'Hall' }]" />
      </template>
      <template #alerts>
        <CheeseField v-model="name" label="Remind me about" />
        <div style="height: 900px" />
        <p id="quiet-hours">Quiet hours</p>
      </template>
      <template #default="{ section }"><p>{{ section }}</p></template>
    </CheeseSettings>
    <CheeseToast />
    <!-- The older pull-down, kept for apps on an older pin. overflow: hidden, as some app headers have on phones. -->
    <footer class="older"><CheeseMenu /> The older menu</footer>
  </div>
</template>

<style>
.page { max-width: 1080px; margin: 0 auto; padding: 24px 16px; }
.cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); }
.form { display: grid; gap: 16px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; }
.icon { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.older { display: flex; align-items: center; gap: 8px; padding: 8px 16px; overflow: hidden; }
</style>
