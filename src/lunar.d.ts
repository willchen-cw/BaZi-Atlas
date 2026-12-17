declare module 'lunar-javascript' {
  interface Luck {
    getStartYear(): number
    getStartMonth(): number
    getStartDay(): number
    getDaYun(count: number): { getGanZhi(): string }[]
    isForward(): boolean
  }
  interface Calendar {
    getYearInGanZhiExact(): string
    getMonthInGanZhiExact(): string
    getDayInGanZhiExact(): string
    getDayInGanZhiExact2(): string
    getTimeInGanZhi(): string
    getEightChar(): { getYun(gender: number, sect: number): Luck }
  }
  export const Solar: {
    fromYmdHms(y: number, m: number, d: number, h: number, min: number, s: number): { getLunar(): Calendar }
  }
  export const LunarUtil: {
    WU_XING_GAN: Record<string, string>
    WU_XING_ZHI: Record<string, string>
    SHI_SHEN: Record<string, string>
    ZHI_HIDE_GAN: Record<string, string[]>
    NAYIN: Record<string, string>
  }
}
