<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { ref } from 'vue'

const authStore = useAuthStore()
const isLoginOpen = ref(false)
</script>

<template>
  <!-- Loading auth -->
  <nav v-if="!authStore.isUserLoaded" class="flex items-center gap-4">
    <Skeleton class="h-10 w-10 rounded-md" />
    <Skeleton class="h-10 w-10 rounded-full" />
    <Skeleton class="h-9 w-14 rounded-md" />
  </nav>

  <!-- Auth -->
  <nav v-else-if="authStore.isAuthenticated" class="flex items-center gap-4">
    <Tooltip text="Notificações" side="bottom">
      <Button variant="outline" shape="square">
        <i-mingcute:notification-line class="size-6" />
        <Badged dot variant="warning" class="absolute top-2 right-2" />
      </Button>
    </Tooltip>

    <Tooltip text="Minha Conta" side="bottom">
      <RouterLink :to="{ name: 'account' }">
        <Button variant="outline" shape="circle">
          <Avatar :src="authStore.user?.avatarUrl" :name="authStore.user?.name" size="lg" ring />
        </Button>
      </RouterLink>
    </Tooltip>

    <Tooltip text="Mais" side="bottom" :offset="16">
      <Button variant="outline" size="sm" shape="rounded">
        <i-mingcute:down-line class="size-5" />
      </Button>
    </Tooltip>
  </nav>

  <!-- Guest -->
  <template v-else>
    <Button variant="solid" size="nav" shape="xl" @click="isLoginOpen = true"> Entrar </Button>
    <AuthDrawer v-model="isLoginOpen" />
  </template>
</template>
