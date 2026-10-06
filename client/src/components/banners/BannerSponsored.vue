<script setup lang="ts">
import { getRandomSponsoredBannerQuery } from '@/client/@pinia/colada.gen'
import { useQuery } from '@pinia/colada'

const { data: banner, isLoading, error } = useQuery(getRandomSponsoredBannerQuery())
</script>

<template>
  <Skeleton v-if="isLoading" class="max-h-54 min-h-54 rounded-2xl" />

  <div v-else-if="error || !banner" class="hidden" />

  <RouterLink v-else-if="banner.linkUrl" :to="banner.linkUrl">
    <Image :src="banner.imageUrl" :alt="banner.title" class="max-h-54 min-h-54 rounded-2xl" />
  </RouterLink>

  <Image v-else :src="banner.imageUrl" :alt="banner.title" class="max-h-54 min-h-54 rounded-2xl" />
</template>
