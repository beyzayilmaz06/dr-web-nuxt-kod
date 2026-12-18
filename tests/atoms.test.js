// ATOM testleri: en küçük bileşenler doğru görünüyor ve olay gönderiyor mu?
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BasePrice from '@/components/atoms/BasePrice.vue'
import BaseButton from '@/components/atoms/BaseButton.vue'

describe('BasePrice (atom)', () => {
  it('fiyatı Türkçe para biçiminde gösterir', () => {
    const w = mount(BasePrice, { props: { price: 1234.5 } })
    expect(w.text()).toContain('1.234,50 TL')
  })

  it('indirim varsa eski fiyatı da gösterir', () => {
    const w = mount(BasePrice, { props: { price: 80, oldPrice: 100 } })
    expect(w.find('.price__old').text()).toBe('100,00 TL')
  })

  it('eski fiyat yeni fiyattan düşükse indirim göstermez', () => {
    const w = mount(BasePrice, { props: { price: 100, oldPrice: 90 } })
    expect(w.find('.price__old').exists()).toBe(false)
  })
})

describe('BaseButton (atom)', () => {
  it('slot içeriğini yazar ve tıklanınca "click" olayı gönderir', async () => {
    const w = mount(BaseButton, { slots: { default: 'Sepete Ekle' } })
    expect(w.text()).toContain('Sepete Ekle')
    await w.trigger('click')
    expect(w.emitted('click')).toBeTruthy()
  })
})
