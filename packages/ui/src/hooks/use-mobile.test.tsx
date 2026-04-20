import { renderHook, act } from "@testing-library/react"
import { useIsMobile } from "./use-mobile"
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

describe("Behavior: useIsMobile", () => {
  let mediaQueryCallbacks: Set<EventListener>

  // 辅助函数：只暴露最终“行为”，隐藏内部测试实现机制（如派发事件）
  const resizeViewportTo = (width: number) => {
    window.innerWidth = width
    // 模拟浏览器在调整大小时自动执行 matchMedia 事件的行为
    mediaQueryCallbacks.forEach((cb) => cb(new Event("change")))
  }

  beforeEach(() => {
    mediaQueryCallbacks = new Set()
    
    // 我们仅 mock 最底层的 API 来模拟浏览器原生的行为
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        // 动态根据当前的 innerWidth 决定是否 match (断点 768px)
        matches: window.innerWidth < 768,
        media: query,
        onchange: null,
        addListener: vi.fn(), 
        removeListener: vi.fn(), 
        addEventListener: vi.fn((event, handler) => {
          if (event === "change") mediaQueryCallbacks.add(handler)
        }),
        removeEventListener: vi.fn((event, handler) => {
          if (event === "change") mediaQueryCallbacks.delete(handler)
        }),
        dispatchEvent: vi.fn(),
      })),
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe("Given the user visits the app on a Desktop device (width >= 768px)", () => {
    beforeEach(() => {
       window.innerWidth = 1024
    })

    it("Then it should identify the environment as non-mobile", () => {
      const { result } = renderHook(() => useIsMobile())
      expect(result.current).toBe(false)
    })
    
    it("When the user forcefully resizes the browser to a narrow mobile width (e.g. 500px), Then it should immediately update to identify as mobile", () => {
      const { result } = renderHook(() => useIsMobile())
      
      act(() => {
        resizeViewportTo(500)
      })

      expect(result.current).toBe(true)
    })
  })

  describe("Given the user visits the app on a Mobile device (width < 768px)", () => {
    beforeEach(() => {
       window.innerWidth = 375 // iPhone width
    })

    it("Then it should inherently identify the environment as mobile", () => {
      const { result } = renderHook(() => useIsMobile())
      expect(result.current).toBe(true)
    })
    
    it("When the user resizes the layout to a larger width (e.g. rotates an iPad to 800px), Then it should update and identify as non-mobile", () => {
      const { result } = renderHook(() => useIsMobile())
      
      act(() => {
        resizeViewportTo(800)
      })

      expect(result.current).toBe(false)
    })
  })
})
