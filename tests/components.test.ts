// BİLEŞEN testleri: atom ve moleküller doğru görünüyor ve olay (emit) gönderiyor mu?
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import Pagination from '~/components/molecules/Pagination.vue'
import FormField from '~/components/molecules/FormField.vue'

describe('BasePrice (atom)', () => {
  it('fiyatı Türkçe para biçiminde gösterir', () => {
    const w = mount(BasePrice, { props: { price: 1234.5 } })
    expect(w.text()).toContain('1.234,50 TL')
  })
})

describe('BaseButton (atom)', () => {
  it('slot içeriğini yazar ve tıklanınca "click" gönderir', async () => {
    const w = mount(BaseButton, { slots: { default: 'Sepete Ekle' } })
    expect(w.text()).toContain('Sepete Ekle')
    await w.trigger('click')
    expect(w.emitted('click')).toBeTruthy()
  })

  it('disabled iken tıklanamaz', () => {
    const w = mount(BaseButton, { props: { disabled: true }, slots: { default: 'Gönder' } })
    expect(w.attributes('disabled')).toBeDefined()
  })
})

describe('BaseRating (atom)', () => {
  it('seçilebilir halde tıklanan yıldızı "change" ile gönderir', async () => {
    const w = mount(BaseRating, { props: { value: 0, interactive: true } })
    const stars = w.findAll('button')
    expect(stars).toHaveLength(5)
    await stars[3]!.trigger('click')
    expect(w.emitted('change')?.[0]).toEqual([4])
  })
})

describe('QuantitySelector (molekül)', () => {
  it('+ ve - adet değişikliğini yukarı gönderir', async () => {
    const w = mount(QuantitySelector, { props: { qty: 2 } })
    const buttons = w.findAll('button')
    await buttons[buttons.length - 1]!.trigger('click')
    expect(w.emitted('change')?.[0]).toEqual([3])
    await buttons[0]!.trigger('click')
    expect(w.emitted('change')?.[1]).toEqual([1])
  })

  it('adet 1 iken - basılırsa "remove" gönderir', async () => {
    const w = mount(QuantitySelector, { props: { qty: 1 } })
    await w.findAll('button')[0]!.trigger('click')
    expect(w.emitted('remove')).toBeTruthy()
  })
})

describe('Pagination (molekül)', () => {
  it('sayfa numarasına tıklanınca "change" gönderir', async () => {
    const w = mount(Pagination, { props: { page: 1, totalPages: 5 } })
    const two = w.findAll('button').find((b) => b.text() === '2')
    await two!.trigger('click')
    expect(w.emitted('change')?.[0]).toEqual([2])
  })
})

describe('FormField (molekül)', () => {
  it('hata mesajını gösterir', () => {
    const w = mount(FormField, { props: { label: 'E-posta', id: 'e', error: 'Geçerli bir e-posta girin.' } })
    expect(w.text()).toContain('Geçerli bir e-posta girin.')
  })
})
