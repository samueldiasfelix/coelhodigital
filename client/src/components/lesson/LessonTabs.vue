<script setup lang="ts">
import { ref } from 'vue'
import IconDownload from '~icons/mingcute/download-fill'
import IconArrowRight from '~icons/mingcute/external-link-fill'
import IconLink from '~icons/mingcute/link-fill'
import IconPdf from '~icons/vscode-icons/file-type-pdf2'
import IconWord from '~icons/vscode-icons/file-type-word'
import IconZip from '~icons/vscode-icons/file-type-zip'

export interface Attachment {
  id: number
  name: string
  size?: string
  type: 'pdf' | 'doc' | 'link' | 'zip'
  url: string
}

defineProps<{
  description?: string
  attachments?: Attachment[]
}>()

const notes = ref('')

const attachIcon: Record<Attachment['type'], object> = {
  pdf: IconPdf,
  doc: IconWord,
  link: IconLink,
  zip: IconZip,
}

const actionIcon: Record<Attachment['type'], object> = {
  pdf: IconDownload,
  doc: IconDownload,
  zip: IconDownload,
  link: IconArrowRight,
}
</script>

<template>
  <Tab default-value="desc">
    <TabList>
      <TabTrigger value="desc">Descrição</TabTrigger>
      <TabTrigger value="attach">Materiais</TabTrigger>
      <TabTrigger value="notes">Anotações</TabTrigger>
    </TabList>

    <div class="p-4 md:p-5">
      <TabItem value="desc">
        <p v-if="description" class="text-sm leading-6 whitespace-pre-line text-white/45">
          {{ description }}
        </p>
        <p v-else class="text-sm text-white/25 italic">Sem descrição disponível.</p>
      </TabItem>

      <TabItem value="attach">
        <div v-if="attachments?.length" class="flex flex-col gap-2">
          <a
            v-for="att in attachments"
            :key="att.id"
            :href="att.url"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-2.5 rounded-xl border border-white/7 bg-white/3 px-3 py-3 transition-colors hover:bg-white/6 active:bg-white/8"
          >
            <component :is="attachIcon[att.type]" class="size-4 shrink-0 text-white/35" />

            <span class="flex-1 truncate text-xs font-medium text-white/65">
              {{ att.name }}
            </span>

            <span v-if="att.size" class="text-2xs shrink-0 text-white/25">
              {{ att.size }}
            </span>

            <component :is="actionIcon[att.type]" class="size-3.5 shrink-0 text-white/25" />
          </a>
        </div>
        <p v-else class="text-sm text-white/25 italic">Nenhum material disponível.</p>
      </TabItem>

      <TabItem value="notes" keep-alive>
        <Textarea
          v-model="notes"
          placeholder="Suas anotações sobre essa aula..."
          autocomplete="off"
        />
      </TabItem>
    </div>
  </Tab>
</template>
