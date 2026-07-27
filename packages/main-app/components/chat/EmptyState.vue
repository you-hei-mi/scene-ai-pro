<script setup lang="ts">
/**
 * EmptyState — 聊天空状态欢迎页
 * 设计来源：原型图 scene_ai_1 新会话欢迎页
 * 功能：欢迎标题、副标题、三行跑马灯提示词
 */

const emit = defineEmits<{
  send: [text: string];
}>();

/** 跑马灯三行提示词 */
const track1 = ['优化 Python 脚本性能', '策划品牌夏季营销方案', '解释量子纠缠的基本原理', '翻译一份法律合规文档', '编写科幻短篇小说剧本', '分析上季度销售数据趋势'];
const track2 = ['设计一套极简主义 UI 组件', '总结这篇长文的核心观点', '模拟面试：高级前端工程师', '制定一周健身与饮食计划', '重构遗留系统的数据库架构', '创作一首关于秋天的现代诗'];
const track3 = ['生成一份周报自动化脚本', '探索 Web3 的未来应用场景', '润色学术论文的摘要部分', '寻找适合初学者的木工项目', '对比不同大语言模型的优劣', '策划一场 50 人的团建活动'];

/** 点击跑马灯项填充输入 */
function usePrompt(text: string) {
  emit('send', text);
}
</script>

<template>
  <div class="message-stream flex flex-1 flex-col items-center justify-center overflow-y-auto p-xl pb-32">
    <div class="mx-auto flex w-full max-w-4xl flex-col items-center py-2xl pt-3xl text-center">
      <!-- 欢迎标题 -->
      <h1 class="mb-4 font-display text-2xl font-bold leading-tight tracking-tight text-on-surface">
        今天想聊些什么？
      </h1>
      <p class="mb-3xl mb-[4rem] max-w-lg font-body-md text-body-md text-text-soft">
        选择一个智能体或直接开始对话，激发无限创意灵感。
      </p>

      <!-- 跑马灯区域 -->
      <div class="relative w-full space-y-md overflow-hidden py-xl">
        <!-- 第一行：正向滚动 -->
        <div class="flex overflow-hidden">
          <div class="animate-marquee">
            <button
              v-for="(item, i) in [...track1, ...track1]"
              :key="'t1-' + i"
              class="marquee-item mx-2 flex-shrink-0 rounded-md border border-outline-variant/20 bg-panel-muted px-xl py-sm text-sm text-text-soft transition-all hover:border-accent-ring hover:bg-accent-soft hover:text-primary"
              @click="usePrompt(item)"
            >
              {{ item }}
            </button>
          </div>
        </div>

        <!-- 第二行：反向滚动 -->
        <div class="flex overflow-hidden" style="margin-left: -150px;">
          <div class="animate-marquee-reverse">
            <button
              v-for="(item, i) in [...track2, ...track2]"
              :key="'t2-' + i"
              class="marquee-item mx-2 flex-shrink-0 rounded-md border border-outline-variant/20 bg-panel-muted px-xl py-sm text-sm text-text-soft transition-all hover:border-accent-ring hover:bg-accent-soft hover:text-primary"
              @click="usePrompt(item)"
            >
              {{ item }}
            </button>
          </div>
        </div>

        <!-- 第三行：慢速正向滚动 -->
        <div class="flex overflow-hidden" style="margin-left: -50px;">
          <div class="animate-marquee-slow">
            <button
              v-for="(item, i) in [...track3, ...track3]"
              :key="'t3-' + i"
              class="marquee-item mx-2 flex-shrink-0 rounded-md border border-outline-variant/20 bg-panel-muted px-xl py-sm text-sm text-text-soft transition-all hover:border-accent-ring hover:bg-accent-soft hover:text-primary"
              @click="usePrompt(item)"
            >
              {{ item }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 跑马灯单项样式 */
.marquee-item {
  white-space: nowrap;
  transform: translateY(0);
}
.marquee-item:hover {
  transform: translateY(-2px);
}
</style>
