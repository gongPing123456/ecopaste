import { proxy } from "valtio";
import type { ClipboardCategory, ClipboardRange } from "@/types/clipboard";

interface ClipboardViewState {
  category: ClipboardCategory | null;
  keyword: string;
  groupId: string | null;
  range: ClipboardRange;
}

/**
 * 剪贴板窗口的 UI 临时状态（非持久化）。
 * 跨组件共享：Header 搜索框写入 `keyword`，Group 写入范围/分类/分组，List 监听后驱动查询。
 * 注意：这里的字段会被 List 用 `...rest` 透传成查询参数，**不要**塞进与 `ClipboardItemQuery` 同名
 * 但语义不同的字段（例如「窗口是否固定」要另起 store，否则会被当成 `pinned`(条目置顶) 过滤）。
 * `limit` / `offset` 不在这里——分页由 `useClipboardItems` 内部 `useInfiniteScroll` 管理。
 */
export const clipboardViewState = proxy<ClipboardViewState>({
  category: null,
  groupId: null,
  keyword: "",
  range: "all",
});

interface ClipboardSearchInputState {
  /**
   * 同步聚焦搜索框的函数引用，由 SearchInput 挂载时写入、卸载时清空。
   * List 在「直接输入搜索」拦截到文字键时同步调用它，让焦点在 keydown 阶段
   * 就落到搜索框，随后的字符与 IME 组合都由 input 原生处理。
   */
  focus: (() => void) | null;
}

/**
 * 搜索框聚焦句柄：与 `clipboardViewState` 解耦，避免 List 对其全量 snapshot
 * 的副作用（清空选中态 / 关闭预览）被反复触发。用函数引用而非状态信号，
 * 保证 List 能在 keydown 处理器内同步聚焦，无需等待 React 渲染。
 */
export const clipboardSearchInputState = proxy<ClipboardSearchInputState>({
  focus: null,
});
