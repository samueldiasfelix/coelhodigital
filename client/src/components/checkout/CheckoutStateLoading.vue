<template>
  <div class="flex w-full flex-col items-center gap-6 pt-0 pb-8 lg:pt-8 lg:pb-25">
    <!-- Banner -->
    <div class="h-54 w-full animate-pulse rounded-2xl bg-neutral-200" />

    <!-- Card principal -->
    <div class="w-full max-w-xl rounded-xl border border-neutral-200 bg-white">
      <!-- locale -->
      <div class="flex items-center justify-center gap-3 px-4 py-3">
        <div class="h-4 w-20 animate-pulse rounded bg-neutral-200" />
      </div>

      <!-- product -->
      <div class="flex gap-4 px-4 py-4">
        <div class="h-16 w-16 animate-pulse rounded-md bg-neutral-200" />

        <div class="flex flex-1 flex-col gap-2">
          <div class="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
          <div class="h-3 w-1/2 animate-pulse rounded bg-neutral-200" />
          <div class="h-4 w-1/3 animate-pulse rounded bg-neutral-200" />
        </div>
      </div>

      <div class="h-px bg-neutral-200" />

      <!-- inputs -->
      <section class="flex flex-col gap-4 px-6 py-4">
        <div class="space-y-2">
          <div class="h-3 w-24 animate-pulse rounded bg-neutral-200" />
          <div class="h-9 w-full animate-pulse rounded-md bg-neutral-200" />
        </div>

        <div class="space-y-2">
          <div class="h-3 w-28 animate-pulse rounded bg-neutral-200" />
          <div class="h-9 w-full animate-pulse rounded-md bg-neutral-200" />
        </div>

        <div class="space-y-2">
          <div class="h-3 w-32 animate-pulse rounded bg-neutral-200" />
          <div class="h-9 w-full animate-pulse rounded-md bg-neutral-200" />
        </div>

        <div class="space-y-2">
          <div class="h-3 w-24 animate-pulse rounded bg-neutral-200" />
          <div class="h-9 w-full animate-pulse rounded-md bg-neutral-200" />
        </div>

        <!-- coupon -->
        <div class="space-y-2">
          <div class="h-4 w-40 animate-pulse rounded bg-neutral-200" />
          <div class="h-9 w-full animate-pulse rounded-md bg-neutral-200" />
        </div>
      </section>

      <div class="h-px bg-neutral-200" />

      <!-- payment methods -->
      <div class="space-y-3 px-6 py-4">
        <div class="h-4 w-32 animate-pulse rounded bg-neutral-200" />
        <div class="h-10 w-full animate-pulse rounded-md bg-neutral-200" />
        <div class="h-10 w-full animate-pulse rounded-md bg-neutral-200" />
      </div>

      <div class="h-px bg-neutral-200" />

      <!-- summary -->
      <div class="space-y-3 px-6 py-4">
        <div class="flex justify-between">
          <div class="h-4 w-40 animate-pulse rounded bg-neutral-200" />
          <div class="h-4 w-16 animate-pulse rounded bg-neutral-200" />
        </div>

        <div class="flex justify-between">
          <div class="h-4 w-24 animate-pulse rounded bg-neutral-200" />
          <div class="h-4 w-16 animate-pulse rounded bg-neutral-200" />
        </div>

        <div class="mt-4 h-10 w-full animate-pulse rounded-md bg-neutral-200" />
      </div>

      <!-- footer -->
      <div class="px-6 pt-2 pb-6">
        <div class="h-3 w-48 animate-pulse rounded bg-neutral-200" />
      </div>
    </div>
  </div>
</template>
