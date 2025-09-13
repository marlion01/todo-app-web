import { cn } from '@/lib/utils'

describe('utils', () => {
  describe('cn (className utility)', () => {
    it('merges class names correctly', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2')
    })

    it('handles conditional classes', () => {
      expect(cn('base', true && 'conditional', false && 'hidden')).toBe('base conditional')
    })

    it('handles undefined and null values', () => {
      expect(cn('base', undefined, null, 'valid')).toBe('base valid')
    })

    it('handles Tailwind conflicting classes', () => {
      expect(cn('px-2 py-1 px-3')).toBe('py-1 px-3')
    })

    it('handles empty input', () => {
      expect(cn()).toBe('')
    })

    it('handles object syntax', () => {
      expect(cn({
        'base-class': true,
        'conditional-class': false,
        'another-class': true
      })).toBe('base-class another-class')
    })

    it('handles arrays', () => {
      expect(cn(['class1', 'class2'], 'class3')).toBe('class1 class2 class3')
    })
  })
})