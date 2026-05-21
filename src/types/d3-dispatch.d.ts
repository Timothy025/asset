declare module 'd3-dispatch' {
  export interface Dispatch<This = any> {
    on(typenames: string, callback: ((this: This, ...args: any[]) => void) | null): this
    call(type: string, that?: This, ...args: any[]): void
    apply(type: string, that?: This, args?: any[]): void
    copy(): Dispatch<This>
  }

  export function dispatch<This = any>(...types: string[]): Dispatch<This>
}
